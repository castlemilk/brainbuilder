#!/usr/bin/env python3
"""Render first; optionally deliver pinned images through Paprika CRs.

Isolation/RBAC are bootstrapped separately because the Paprika manager cannot
create namespace quotas/limits. API/web workloads remain Paprika-managed.
No registry authentication or credentials are handled by this script.
"""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import subprocess
import time

ROOT = Path(__file__).resolve().parents[1]
GROUP = "pipelines.paprika.io/v1alpha1"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--api-image", required=True)
    parser.add_argument("--runner-image", required=True)
    parser.add_argument("--web-image", required=True)
    parser.add_argument("--hostname", default="brainbuilder.apps.deephost.benebsworth.com")
    parser.add_argument("--pull-secret", default="")
    parser.add_argument("--runtime-class", default="")
    parser.add_argument("--trusted-catalog", type=Path, default=ROOT / "packages/learning-model/src/coding-catalog.json", help="Canonical catalog, provisioned only as an API-mounted Secret; never rendered or published")
    parser.add_argument("--trusted-catalog-secret", default="brainbuilder-trusted-catalog")
    parser.add_argument("--release-name", default="", help="Resume a previously rendered immutable release after an interrupted apply")
    parser.add_argument("--reuse-bootstrap", action="store_true", help="Reuse existing namespaces, isolation/RBAC and trusted catalog for a workload-only update")
    parser.add_argument("--output", type=Path, default=Path("/tmp/brainbuilder-deployment"))
    parser.add_argument("--kubeconfig", default=str(Path.home() / "projects/paprika/terraform/omega.kubeconfig"))
    parser.add_argument("--expected-context", default="admin@vke-40ee226a-9fd0-43fc-9571-e4a44668098d")
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--allow-local-images", action="store_true", help="For reviewing a build before registry publication; never combines with --apply")
    args = parser.parse_args()
    for image in (args.api_image, args.runner_image, args.web_image):
        if "@sha256:" not in image and not args.allow_local_images:
            parser.error("Pin every image to a registry digest before deployment.")
    if args.apply and args.allow_local_images:
        parser.error("Local image review cannot be deployed.")
    args.output.mkdir(parents=True, exist_ok=True)
    helm = ["helm", "template", "brainbuilder", str(ROOT / "deploy/chart"), "--namespace", "brainbuilder"]
    for key, value in {"apiImage": args.api_image, "runnerImage": args.runner_image, "webImage": args.web_image, "gateway.hostname": args.hostname, "imagePullSecret": args.pull_secret, "runtimeClass": args.runtime_class, "trustedCatalogSecret": args.trusted_catalog_secret}.items():
        helm += ["--set-string", key + "=" + value]
    isolation = subprocess.check_output(helm + ["--show-only", "templates/runner-isolation.yaml"], text=True)
    workloads = subprocess.check_output(helm + ["--set", "isolation.create=false"], text=True)
    (args.output / "isolation.yaml").write_text(isolation)
    (args.output / "workloads.yaml").write_text(workloads)
    digest = hashlib.sha256(workloads.encode()).hexdigest()[:10]
    release_name = args.release_name or "brainbuilder-release-" + digest + "-" + str(int(time.time()))
    snapshot = release_name + "-manifests"
    labels = {"app.paprika.io/managed-by": "paprika", "app.paprika.io/name": "brainbuilder", "app.paprika.io/project": "default"}
    def resource(kind, name, spec):
        return {"apiVersion": GROUP, "kind": kind, "metadata": {"name": name, "namespace": "brainbuilder", "labels": labels.copy()}, "spec": spec}
    application = resource("Application", "brainbuilder", {
        "project": "default", "source": {"type": "inline", "inline": {"configMapRef": snapshot}},
        "strategy": "Rolling", "syncPolicy": "Auto", "stages": [{"name": "default", "ring": 1}],
        "healthChecks": [{"name": "execution-api", "expression": "http.statusCode == 200 && http.bodyJson.ready == true", "httpProbe": {"url": "http://brainbuilder-api.brainbuilder:8080/api/code/health", "expectedStatus": 200, "timeout": 5}, "interval": "30s"}],
    })
    stage = resource("Stage", "brainbuilder-default", {"name": "default", "ring": 1, "templates": []})
    release = resource("Release", release_name, {"pipeline": "", "target": "brainbuilder-default", "manifestSource": {"configMapRef": snapshot}})
    release["metadata"]["labels"]["app.paprika.io/release"] = release_name
    configmap = {"apiVersion": "v1", "kind": "ConfigMap", "metadata": {"name": snapshot, "namespace": "brainbuilder", "labels": release["metadata"]["labels"]}, "immutable": True, "data": {"manifests.yaml": workloads}}
    plan = {"apiVersion": "v1", "kind": "List", "items": [application, stage, configmap, release]}
    (args.output / "paprika-release.json").write_text(json.dumps(plan, indent=2))
    print("Rendered isolation.yaml, workloads.yaml and paprika-release.json in", args.output, flush=True)
    print("HTTPS hostname:", args.hostname, flush=True)
    if not args.apply:
        print("Render only; nothing was applied or published.")
        return
    kubectl = ["kubectl", "--kubeconfig", args.kubeconfig]
    def command(command_args, mutation=False, data=None):
        if mutation:
            context = subprocess.check_output(kubectl + ["config", "current-context"], text=True).strip()
            if context != args.expected_context:
                raise RuntimeError("Refusing mutation: Kubernetes context differs from --expected-context")
        return subprocess.check_output(kubectl + command_args, input=data, text=True)
    def apply(obj):
        result = command(["apply", "-f", "-"], mutation=True, data=json.dumps(obj))
        print(result.strip(), flush=True)
        resource_type = obj["kind"].lower()
        if "/" in obj["apiVersion"]:
            resource_type += "." + obj["apiVersion"].split("/")[0]
        return json.loads(command(["get", resource_type, obj["metadata"]["name"], "-n", obj["metadata"].get("namespace", "brainbuilder"), "-o", "json"]))
    if args.reuse_bootstrap:
        command(["get", "namespace", "brainbuilder", "-o", "name"])
        command(["get", "secret", args.trusted_catalog_secret, "-n", "brainbuilder", "-o", "name"])
        print("Reusing existing isolation/RBAC and API-only trusted catalog; no bootstrap changes.", flush=True)
    else:
        apply({"apiVersion": "v1", "kind": "Namespace", "metadata": {"name": "brainbuilder", "labels": {"pod-security.kubernetes.io/enforce": "restricted"}}})
        print(command(["apply", "-f", str(args.output / "isolation.yaml")], mutation=True).strip(), flush=True)
        # Keep trusted test inputs/answers out of public images and manifest snapshots.
        # Only this Secret contains them; it is mounted read-only by the trusted API.
        catalog = json.loads(args.trusted_catalog.read_text())
        if not isinstance(catalog, list) or not catalog:
            raise RuntimeError("Trusted catalog must be a non-empty JSON array")
        stripped = [{key: problem[key] for key in ("id", "functionName", "tests")} for problem in catalog]
        encoded_catalog = base64.b64encode(json.dumps(stripped, separators=(",", ":")).encode()).decode()
        secret = {"apiVersion": "v1", "kind": "Secret", "metadata": {"name": args.trusted_catalog_secret, "namespace": "brainbuilder"}, "type": "Opaque", "data": {"coding-catalog.json": encoded_catalog}}
        print(command(["apply", "--server-side", "--field-manager=brainbuilder-deploy", "-f", "-"], mutation=True, data=json.dumps(secret)).strip(), flush=True)
    command(["get", "networkpolicy", "deny-all-execution", "-n", "brainbuilder-execution", "-o", "json"])
    command(["get", "resourcequota", "execution-budget", "-n", "brainbuilder-execution", "-o", "json"])
    app_live = apply(application)
    owner = {"apiVersion": GROUP, "kind": "Application", "name": "brainbuilder", "uid": app_live["metadata"]["uid"], "controller": True}
    stage["metadata"]["ownerReferences"] = [owner]
    apply(stage)
    apply(configmap)
    release["metadata"]["ownerReferences"] = [owner]
    release_live = apply(release)
    command(["patch", "configmap", snapshot, "-n", "brainbuilder", "--type", "merge", "-p", json.dumps({"metadata": {"ownerReferences": [{"apiVersion": GROUP, "kind": "Release", "name": release_name, "uid": release_live["metadata"]["uid"], "controller": True}]}})], mutation=True)
    command(["patch", "applications.pipelines.paprika.io", "brainbuilder", "-n", "brainbuilder", "--subresource", "status", "--type", "merge", "-p", json.dumps({"status": {"releaseRef": release_name}})], mutation=True)
    observed = json.loads(command(["get", "applications.pipelines.paprika.io", "brainbuilder", "-n", "brainbuilder", "-o", "json"]))
    if observed.get("status", {}).get("releaseRef") != release_name:
        raise RuntimeError("Paprika did not retain the expected Release reference")
    print("Paprika delivery started:", release_name, flush=True)
    print("Inspect Application/Release and verify rollout + endpoint before declaring deployment complete.")


if __name__ == "__main__":
    main()
