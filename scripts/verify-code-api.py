#!/usr/bin/env python3
"""Verify grading and sandbox boundaries through the actual deployed HTTP API."""
import argparse
import json
from pathlib import Path
import sys
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend/runner"))
from check_languages import worked_answers  # noqa: E402

WRONG = {
    "javascript": "function twoSum(){return [];}",
    "python": "def twoSum(values,target):\n    return []",
    "java": "class Solution { public int[] twoSum(int[] values, int target) { return new int[0]; } }",
    "cpp": "vector<int> twoSum(vector<int> values, int target) { return {}; }",
    "go": "func twoSum(values []int, target int) []int { return []int{} }",
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--origin", default="https://brainbuilder.apps.deephost.benebsworth.com")
    args = parser.parse_args()
    origin = args.origin.rstrip("/")
    catalog = json.loads((ROOT / "packages/learning-model/src/coding-catalog.json").read_text())
    problem = next(problem for problem in catalog if problem["id"] == "pair-indices")

    def request(path, payload=None):
        data = None if payload is None else json.dumps(payload).encode()
        req = urllib.request.Request(origin + path, data=data, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=70) as response:
            return json.load(response)

    def run(language, code, mode="submit"):
        result = request("/api/code/run", {"problemId": problem["id"], "language": language, "code": code, "mode": mode})
        for case in result["results"]:
            if case["hidden"]:
                assert not any(key in case for key in ("expected", "actual", "args", "stdout")), "private case details leaked"
                assert case["label"].startswith("Hidden test "), "private case label leaked"
        return result

    health = request("/api/code/health")
    assert health["ready"] is True and set(health["languages"]) == set(WRONG), health
    print("PASS runner readiness", flush=True)
    worked = worked_answers()
    for language in WRONG:
        accepted = run(language, problem["solutions"].get(language) or worked[language][problem["id"]]["answer"])
        assert accepted["status"] == "passed" and accepted["passed"] == accepted["total"] == len(problem["tests"]), accepted
        print("PASS", language, "accepted and private results redacted", flush=True)
        rejected = run(language, WRONG[language])
        assert rejected["status"] == "failed" and rejected["passed"] < rejected["total"], rejected
        print("PASS", language, "incorrect submission rejected", flush=True)
    timeout = run("javascript", "function twoSum(){while(true){}}", "sample")
    assert timeout["status"] == "timeout", timeout
    print("PASS time limit", flush=True)

    reference = problem["solutions"]["python"].replace("def twoSum(", "def solve(", 1)
    code = reference + '''
import base64,json,os,socket
def twoSum(values,target):
    assert os.getuid() == 61187
    assert not os.path.exists('/var/run/secrets/kubernetes.io/serviceaccount/token')
    try:
        open('/opt/forbidden','w').write('no')
        raise AssertionError('root filesystem writable')
    except OSError:
        pass
    try:
        socket.create_connection(('1.1.1.1',80),timeout=0.2)
        raise AssertionError('network egress allowed')
    except OSError:
        pass
    parent_env=open('/proc/%d/environ'%os.getppid(),'rb').read().split(b'\\x00')
    payload=next(value.split(b'=',1)[1] for value in parent_env if value.startswith(b'BRAINBUILDER_INPUT='))
    print(json.dumps({'isolation':True,'args':json.loads(base64.b64decode(payload))['args']}))
    return solve(values,target)
'''
    isolated = run("python", code)
    assert isolated["status"] == "passed", isolated
    public_args = [case["args"] for case in problem["tests"] if not case["hidden"]]
    diagnostics = [json.loads(line) for line in isolated["stdout"].splitlines()]
    assert diagnostics and all(item == {"isolation": True, "args": public_args} for item in diagnostics), "public diagnostics included private inputs"
    print("PASS network denial, token absence, non-root identity, read-only root and separate private batch", flush=True)
    print("PASS deployed execution API", flush=True)


if __name__ == "__main__":
    main()
