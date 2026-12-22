package coderunner

import (
	"bytes"
	"context"
	"crypto/tls"
	"crypto/x509"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

type KubernetesExecutor struct {
	Image, Namespace, RuntimeClass, ImagePullSecret, URL, TokenPath string
	Client                                                          *http.Client
}

func NewKubernetesExecutor(image, namespace, runtimeClass string) (*KubernetesExecutor, error) {
	if namespace == "" || !regexpNamespace(namespace) {
		return nil, errors.New("invalid execution namespace")
	}
	ca, err := os.ReadFile("/var/run/secrets/kubernetes.io/serviceaccount/ca.crt")
	if err != nil {
		return nil, err
	}
	pool := x509.NewCertPool()
	if !pool.AppendCertsFromPEM(ca) {
		return nil, errors.New("invalid Kubernetes CA")
	}
	transport := &http.Transport{TLSClientConfig: &tls.Config{RootCAs: pool, MinVersion: tls.VersionTLS12}}
	return &KubernetesExecutor{Image: image, Namespace: namespace, RuntimeClass: runtimeClass, ImagePullSecret: os.Getenv("BRAINBUILDER_IMAGE_PULL_SECRET"),
		URL:       "https://" + os.Getenv("KUBERNETES_SERVICE_HOST") + ":" + os.Getenv("KUBERNETES_SERVICE_PORT"),
		TokenPath: "/var/run/secrets/kubernetes.io/serviceaccount/token", Client: &http.Client{Transport: transport, Timeout: 8 * time.Second}}, nil
}
func regexpNamespace(value string) bool {
	if len(value) > 63 {
		return false
	}
	for _, c := range value {
		if !(c >= 'a' && c <= 'z') && !(c >= '0' && c <= '9') && c != '-' {
			return false
		}
	}
	return value != "" && value[0] != '-' && value[len(value)-1] != '-'
}
func (k *KubernetesExecutor) request(ctx context.Context, method, path string, body any) ([]byte, error) {
	var reader io.Reader
	if body != nil {
		data, err := json.Marshal(body)
		if err != nil {
			return nil, err
		}
		reader = bytes.NewReader(data)
	}
	req, err := http.NewRequestWithContext(ctx, method, k.URL+path, reader)
	if err != nil {
		return nil, err
	}
	token, err := os.ReadFile(k.TokenPath)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+strings.TrimSpace(string(token)))
	req.Header.Set("Content-Type", "application/json")
	res, err := k.Client.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	if res.StatusCode < 200 || res.StatusCode >= 300 {
		return nil, fmt.Errorf("Kubernetes API status %d", res.StatusCode)
	}
	data, err := io.ReadAll(io.LimitReader(res.Body, MaxOutputBytes+1))
	if err != nil {
		return nil, err
	}
	if len(data) > MaxOutputBytes {
		return nil, errors.New("worker output limit exceeded")
	}
	return data, nil
}
func (k *KubernetesExecutor) job(name, encoded string) map[string]any {
	pod := map[string]any{
		"restartPolicy": "Never", "automountServiceAccountToken": false, "enableServiceLinks": false,
		"serviceAccountName": "execution-worker", "terminationGracePeriodSeconds": 1,
		"securityContext": map[string]any{"runAsNonRoot": true, "runAsUser": 61187, "runAsGroup": 61187, "fsGroup": 61187, "seccompProfile": map[string]string{"type": "RuntimeDefault"}},
		"containers": []any{map[string]any{
			"name": "runner", "image": k.Image, "imagePullPolicy": "IfNotPresent",
			"env":             []any{map[string]string{"name": "BRAINBUILDER_INPUT", "value": encoded}},
			"resources":       map[string]any{"requests": map[string]string{"cpu": "100m", "memory": "64Mi"}, "limits": map[string]string{"cpu": "500m", "memory": "192Mi", "ephemeral-storage": "32Mi"}},
			"securityContext": map[string]any{"allowPrivilegeEscalation": false, "readOnlyRootFilesystem": true, "capabilities": map[string]any{"drop": []string{"ALL"}}},
			"volumeMounts":    []any{map[string]any{"name": "scratch", "mountPath": "/tmp"}},
		}},
		"volumes": []any{map[string]any{"name": "scratch", "emptyDir": map[string]string{"medium": "Memory", "sizeLimit": "16Mi"}}},
	}
	if k.RuntimeClass != "" {
		pod["runtimeClassName"] = k.RuntimeClass
	}
	if k.ImagePullSecret != "" {
		pod["imagePullSecrets"] = []any{map[string]string{"name": k.ImagePullSecret}}
	}
	return map[string]any{"apiVersion": "batch/v1", "kind": "Job", "metadata": map[string]any{"name": name, "namespace": k.Namespace, "labels": map[string]string{"app": "brainbuilder-execution"}},
		"spec": map[string]any{"backoffLimit": 0, "activeDeadlineSeconds": 30, "ttlSecondsAfterFinished": 60,
			"template": map[string]any{"metadata": map[string]any{"labels": map[string]string{"app": "brainbuilder-execution", "run": name}}, "spec": pod}}}
}
func (k *KubernetesExecutor) Execute(ctx context.Context, input Input) ([]Output, error) {
	// A missing deny-all policy must never silently enable networked execution.
	if !k.Health(ctx).Ready {
		return nil, errors.New("execution isolation not ready")
	}
	encoded, err := payload(input)
	if err != nil {
		return nil, err
	}
	name := randomName()
	jobs := "/apis/batch/v1/namespaces/" + k.Namespace + "/jobs"
	if _, err := k.request(ctx, "POST", jobs, k.job(name, encoded)); err != nil {
		return nil, err
	}
	defer func() {
		cleanup, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_, _ = k.request(cleanup, "DELETE", jobs+"/"+name, map[string]any{"apiVersion": "v1", "kind": "DeleteOptions", "propagationPolicy": "Background"})
	}()
	ticker := time.NewTicker(400 * time.Millisecond)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return nil, ctx.Err()
		case <-ticker.C:
		}
		data, err := k.request(ctx, "GET", "/api/v1/namespaces/"+k.Namespace+"/pods?labelSelector="+url.QueryEscape("run="+name), nil)
		if err != nil {
			return nil, err
		}
		var pods struct {
			Items []struct {
				Metadata struct {
					Name string `json:"name"`
				} `json:"metadata"`
				Status struct {
					Phase string `json:"phase"`
				} `json:"status"`
			} `json:"items"`
		}
		if err := json.Unmarshal(data, &pods); err != nil {
			return nil, err
		}
		for _, pod := range pods.Items {
			if pod.Status.Phase == "Failed" {
				return nil, errors.New("execution container failed")
			}
			if pod.Status.Phase != "Succeeded" {
				continue
			}
			logs, err := k.request(ctx, "GET", "/api/v1/namespaces/"+k.Namespace+"/pods/"+pod.Metadata.Name+"/log?container=runner&limitBytes=131073", nil)
			if err != nil {
				return nil, err
			}
			var outputs []Output
			if err := json.Unmarshal(logs, &outputs); err != nil {
				return nil, errors.New("invalid worker output")
			}
			return outputs, nil
		}
	}
}
func (k *KubernetesExecutor) Health(ctx context.Context) Health {
	h := Health{Backend: "kubernetes", Isolation: "hardened containers; shared node kernel", Languages: []string{"javascript", "python"}}
	if k.RuntimeClass != "" {
		h.Isolation = k.RuntimeClass
		if _, err := k.request(ctx, "GET", "/apis/node.k8s.io/v1/runtimeclasses/"+k.RuntimeClass, nil); err != nil {
			h.Message = "Required sandbox runtime is unavailable."
			return h
		}
	}
	policies, err := k.request(ctx, "GET", "/apis/networking.k8s.io/v1/namespaces/"+k.Namespace+"/networkpolicies", nil)
	if err != nil {
		h.Message = "Execution network isolation policy is unavailable."
		return h
	}
	// Network policies are additive. A second policy can undo a deny-all policy.
	// This namespace is reserved for workers, so require its one audited policy.
	var list struct {
		Items []json.RawMessage `json:"items"`
	}
	if json.Unmarshal(policies, &list) != nil || len(list.Items) != 1 {
		h.Message = "Execution namespace requires exactly one deny-all network policy."
		return h
	}
	policy := list.Items[0]
	var p struct {
		Metadata struct {
			Name string `json:"name"`
		} `json:"metadata"`
		Spec struct {
			PodSelector struct {
				MatchLabels      map[string]string `json:"matchLabels"`
				MatchExpressions []any             `json:"matchExpressions"`
			} `json:"podSelector"`
			PolicyTypes []string `json:"policyTypes"`
			Ingress     []any    `json:"ingress"`
			Egress      []any    `json:"egress"`
		} `json:"spec"`
	}
	if json.Unmarshal(policy, &p) != nil || p.Metadata.Name != "deny-all-execution" || len(p.Spec.Ingress) > 0 || len(p.Spec.Egress) > 0 || len(p.Spec.PodSelector.MatchExpressions) > 0 || len(p.Spec.PodSelector.MatchLabels) != 1 || p.Spec.PodSelector.MatchLabels["app"] != "brainbuilder-execution" {
		h.Message = "Execution network isolation policy is invalid."
		return h
	}
	if !contains(p.Spec.PolicyTypes, "Ingress") || !contains(p.Spec.PolicyTypes, "Egress") {
		h.Message = "Execution network isolation must deny ingress and egress."
		return h
	}
	h.Ready = true
	return h
}
func contains(items []string, needle string) bool {
	for _, item := range items {
		if item == needle {
			return true
		}
	}
	return false
}
