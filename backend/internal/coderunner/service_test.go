package coderunner

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

type fakeExecutor struct {
	input   Input
	calls   []Input
	offset  int
	outputs []Output
}

func (f *fakeExecutor) Execute(_ context.Context, input Input) ([]Output, error) {
	f.input = input
	f.calls = append(f.calls, input)
	end := f.offset + len(input.Args)
	if end > len(f.outputs) {
		return nil, nil
	}
	outputs := f.outputs[f.offset:end]
	f.offset = end
	return outputs, nil
}
func (*fakeExecutor) Health(context.Context) Health { return Health{Ready: true} }
func testService(t *testing.T, executor Executor) *Service {
	t.Helper()
	path := filepath.Join(t.TempDir(), "catalog.json")
	data := `[{"id":"sum","functionName":"sum","tests":[{"id":"sample","label":"Sample","args":[2,3],"expected":5,"hidden":false},{"id":"private","label":"Hidden case","args":[17,91],"expected":108,"hidden":true}]}]`
	if err := os.WriteFile(path, []byte(data), 0600); err != nil {
		t.Fatal(err)
	}
	s, err := Load(path, executor)
	if err != nil {
		t.Fatal(err)
	}
	return s
}
func call(s *Service, body string) *httptest.ResponseRecorder {
	mux := http.NewServeMux()
	s.Register(mux)
	r := httptest.NewRequest("POST", "/api/code/run", strings.NewReader(body))
	r.RemoteAddr = "192.0.2.1:1234"
	w := httptest.NewRecorder()
	mux.ServeHTTP(w, r)
	return w
}
func TestSubmitKeepsHiddenAnswersAndDiagnosticsPrivate(t *testing.T) {
	f := &fakeExecutor{outputs: []Output{{Actual: json.RawMessage(`5`), Stdout: "visible\n"}, {Actual: json.RawMessage(`91`), Stdout: "17 91 108 private", Error: "private 17 91 108"}}}
	s := testService(t, f)
	w := call(s, `{"problemId":"sum","language":"javascript","mode":"submit","code":"function sum(a,b){return a+b}"}`)
	if w.Code != 200 {
		t.Fatal(w.Body.String())
	}
	var response Response
	if err := json.Unmarshal(w.Body.Bytes(), &response); err != nil {
		t.Fatal(err)
	}
	if response.Passed != 1 || response.Total != 2 || response.Status != "error" {
		t.Fatalf("unexpected response: %+v", response)
	}
	if strings.Contains(w.Body.String(), "108") || strings.Contains(response.Stdout, "private") {
		t.Fatal("hidden values leaked")
	}
	if response.Results[1].Actual != nil || response.Results[1].Expected != nil {
		t.Fatal("hidden result detail leaked")
	}
	if len(f.calls) != 2 {
		t.Fatal("public and hidden tests shared a container")
	}
	publicInput, _ := json.Marshal(f.calls[0])
	if strings.Contains(string(publicInput), "17") || strings.Contains(string(publicInput), "91") {
		t.Fatal("hidden inputs sent to public container")
	}
	for _, input := range f.calls {
		encoded, _ := json.Marshal(input)
		if strings.Contains(string(encoded), "expected") || strings.Contains(string(encoded), "108") || strings.Contains(string(encoded), "solutions") {
			t.Fatal("trusted answers sent to worker")
		}
	}
}
func TestSampleSelectsOnlyPublicTests(t *testing.T) {
	f := &fakeExecutor{outputs: []Output{{Actual: json.RawMessage(`5`)}}}
	s := testService(t, f)
	w := call(s, `{"problemId":"sum","language":"python","mode":"sample","code":"def sum(a,b): return a+b"}`)
	if w.Code != 200 || len(f.input.Args) != 1 {
		t.Fatal(w.Body.String())
	}
}
func TestPublicNullValuesAreExplicit(t *testing.T) {
	f := &fakeExecutor{outputs: []Output{{Actual: json.RawMessage(`null`)}}}
	s := testService(t, f)
	p := s.problems["sum"]
	p.Tests[0].Expected = nil
	s.problems["sum"] = p
	w := call(s, `{"problemId":"sum","language":"javascript","mode":"sample","code":"function sum(){return null;}"}`)
	for _, fragment := range []string{`"status":"passed"`, `"expected":null`, `"actual":null`} {
		if !strings.Contains(w.Body.String(), fragment) {
			t.Errorf("missing %s in %s", fragment, w.Body.String())
		}
	}
}
func TestCallerCannotProvideTestsOrOversizedCode(t *testing.T) {
	s := testService(t, &fakeExecutor{})
	for _, body := range []string{`{"problemId":"sum","language":"javascript","mode":"submit","code":"x","tests":[]}`, `{"problemId":"sum","language":"bash","mode":"sample","code":"x"}`, `{"problemId":"sum","language":"javascript","mode":"sample","code":"x"} trailing`} {
		if w := call(s, body); w.Code != 400 {
			t.Fatalf("accepted invalid request: %s", body)
		}
	}
	body, _ := json.Marshal(Request{ProblemID: "sum", Language: "javascript", Mode: "sample", Code: strings.Repeat("x", MaxCodeBytes+1)})
	if w := call(s, string(body)); w.Code != 400 {
		t.Fatal("oversized code accepted")
	}
}
func TestEveryLanguageReachesTheWorker(t *testing.T) {
	for _, language := range Languages {
		f := &fakeExecutor{outputs: []Output{{Actual: json.RawMessage(`5`)}}}
		w := call(testService(t, f), `{"problemId":"sum","language":"`+language+`","mode":"sample","code":"x"}`)
		if w.Code != 200 || f.input.Language != language {
			t.Errorf("%s: %s", language, w.Body.String())
		}
	}
}
func TestCompileErrorIsSaidOnceAndSkipsThePrivateContainer(t *testing.T) {
	f := &fakeExecutor{outputs: []Output{{Refused: true, Error: "Solution.java:2: error: cannot find symbol"}}}
	w := call(testService(t, f), `{"problemId":"sum","language":"java","mode":"submit","code":"x"}`)
	var response Response
	if err := json.Unmarshal(w.Body.Bytes(), &response); err != nil {
		t.Fatal(err)
	}
	if response.Status != "error" || response.Passed != 0 || response.Total != 2 || !strings.Contains(response.Error, "Solution.java:2") {
		t.Fatalf("unexpected response: %+v", response)
	}
	if len(f.calls) != 1 {
		t.Fatal("started a private container for code that doesn't compile")
	}
	if response.Results[1].Error != "Hidden test could not complete." {
		t.Fatal("private case said more than it should")
	}
}
func TestTimeoutAndConcurrency(t *testing.T) {
	f := &fakeExecutor{outputs: []Output{{Timeout: true, Error: "Time limit exceeded."}, {Actual: json.RawMessage(`108`)}}}
	s := testService(t, f)
	body := `{"problemId":"sum","language":"javascript","mode":"submit","code":"x"}`
	w := call(s, body)
	if !strings.Contains(w.Body.String(), `"status":"timeout"`) {
		t.Fatal(w.Body.String())
	}
	s.slots <- struct{}{}
	s.slots <- struct{}{}
	if w := call(s, body); w.Code != 429 {
		t.Fatal("concurrency limit not enforced")
	}
}
func TestKubernetesJobSecurityBoundary(t *testing.T) {
	k := &KubernetesExecutor{Image: "example@sha256:abc", Namespace: "execution", RuntimeClass: "gvisor"}
	data, _ := json.Marshal(k.job("run-1", "payload"))
	text := string(data)
	for _, required := range []string{`"automountServiceAccountToken":false`, `"allowPrivilegeEscalation":false`, `"readOnlyRootFilesystem":true`, `"runAsNonRoot":true`, `"drop":["ALL"]`, `"type":"RuntimeDefault"`, `"activeDeadlineSeconds":30`, `"backoffLimit":0`, `"runtimeClassName":"gvisor"`, `"ttlSecondsAfterFinished":60`} {
		if !strings.Contains(text, required) {
			t.Errorf("missing security invariant %s", required)
		}
	}
	for _, forbidden := range []string{"hostPath", "hostNetwork", "privileged", "secretRef", "persistentVolumeClaim"} {
		if strings.Contains(text, forbidden) {
			t.Errorf("unsafe job field %s", forbidden)
		}
	}
}
func TestDockerLimits(t *testing.T) {
	d := &DockerExecutor{Image: "runner", Runtime: "runsc"}
	args := strings.Join(d.arguments("test", "payload"), " ")
	for _, required := range []string{"--network none", "--read-only", "--cap-drop ALL", "--pids-limit 32", "--user 61187:61187", "--memory 192m", "--security-opt no-new-privileges:true", "--runtime runsc"} {
		if !strings.Contains(args, required) {
			t.Error(required)
		}
	}
}

type roundTripFunc func(*http.Request) (*http.Response, error)

func (fn roundTripFunc) RoundTrip(req *http.Request) (*http.Response, error) { return fn(req) }
func TestKubernetesReadinessRejectsNetworkPolicyOverrides(t *testing.T) {
	policy := `{"metadata":{"name":"deny-all-execution"},"spec":{"podSelector":{"matchLabels":{"app":"brainbuilder-execution"}},"policyTypes":["Ingress","Egress"],"ingress":[],"egress":[]}}`
	for _, tc := range []struct {
		name, body string
		ready      bool
	}{
		{"single deny-all", `{"items":[` + policy + `]}`, true},
		{"additive policy", `{"items":[` + policy + `,{"spec":{"egress":[{}]}}]}`, false},
		{"missing policy", `{"items":[]}`, false},
		{"allows network", `{"items":[` + strings.Replace(policy, `"egress":[]`, `"egress":[{}]`, 1) + `]}`, false},
		{"wrong selector", `{"items":[` + strings.Replace(policy, `"app":"brainbuilder-execution"`, `"app":"other"`, 1) + `]}`, false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			token := filepath.Join(t.TempDir(), "token")
			if err := os.WriteFile(token, []byte("test-placeholder"), 0600); err != nil {
				t.Fatal(err)
			}
			k := &KubernetesExecutor{URL: "https://api.test", Namespace: "execution", TokenPath: token, Client: &http.Client{Transport: roundTripFunc(func(*http.Request) (*http.Response, error) {
				return &http.Response{StatusCode: 200, Body: io.NopCloser(strings.NewReader(tc.body))}, nil
			})}}
			if got := k.Health(context.Background()).Ready; got != tc.ready {
				t.Fatalf("ready = %v, want %v", got, tc.ready)
			}
		})
	}
}
