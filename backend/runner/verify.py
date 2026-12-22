"""Integration checks exercise the real container, never local evaluation.

python3 backend/runner/verify.py [--catalog packages/learning-model/src/coding-catalog.json]
"""
import argparse
import base64
import json
import subprocess
import sys


def run(image, language, code, function, args):
    payload = base64.b64encode(json.dumps({"language": language, "code": code, "functionName": function, "args": args}).encode()).decode()
    command = ["docker", "run", "--rm", "--label", "io.brainbuilder.verification=true", "--network", "none", "--cpus", "0.5", "--memory", "192m", "--memory-swap", "192m", "--pids-limit", "32", "--read-only", "--cap-drop", "ALL", "--security-opt", "no-new-privileges:true", "--user", "61187:61187", "--tmpfs", "/tmp:rw,noexec,nosuid,nodev,size=16m", "--env", "BRAINBUILDER_INPUT=" + payload, image]
    completed = subprocess.run(command, capture_output=True, text=True, timeout=35)
    if completed.returncode:
        raise AssertionError(completed.stderr[-1200:])
    return json.loads(completed.stdout)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--image", default="brainbuilder-runner:local")
    parser.add_argument("--catalog")
    opts = parser.parse_args()
    passed = 0
    cases = [
        ("JavaScript return", "javascript", "function check(a,b){console.log('visible');return a+b;}", [[2, 3]], lambda r: r[0]["actual"] == 5 and r[0]["stdout"] == "visible\n"),
        ("Python return", "python", "def check(a,b):\n    return a+b", [[2, 3]], lambda r: r[0]["actual"] == 5),
        ("Syntax error", "javascript", "function check( {", [[]], lambda r: bool(r[0]["error"])),
        ("Reject NaN", "javascript", "function check(){return NaN;}", [[]], lambda r: bool(r[0]["error"])),
        ("Reject nested Infinity", "javascript", "function check(){return {value:Infinity};}", [[]], lambda r: bool(r[0]["error"])),
        ("Reject nested undefined", "javascript", "function check(){return {value:undefined};}", [[]], lambda r: bool(r[0]["error"])),
        ("Infinite loop timeout", "javascript", "function check(){while(true){}}", [[]], lambda r: r[0]["timeout"]),
        ("Output flood", "javascript", "function check(){console.log('x'.repeat(100000));return 0}", [[]], lambda r: "Output limit" in r[0]["error"]),
        ("Non-root identity", "python", "import os\ndef check(): return os.getuid()", [[]], lambda r: r[0]["actual"] == 61187),
        ("No service token", "python", "import os\ndef check(): return os.path.exists('/var/run/secrets/kubernetes.io/serviceaccount/token')", [[]], lambda r: r[0]["actual"] is False),
        ("Read-only root", "python", "def check():\n    try:\n        open('/opt/forbidden','w').write('no')\n        return False\n    except OSError:\n        return True", [[]], lambda r: r[0]["actual"] is True),
        ("Network denied", "python", "import socket\ndef check():\n    try:\n        socket.create_connection(('1.1.1.1',80),timeout=0.2)\n        return False\n    except OSError:\n        return True", [[]], lambda r: r[0]["actual"] is True),
    ]
    for label, language, code, args, verify in cases:
        result = run(opts.image, language, code, "check", args)
        if not verify(result):
            raise AssertionError(label + ": " + json.dumps(result))
        passed += 1
        print("PASS", label, flush=True)
    if opts.catalog:
        with open(opts.catalog) as source:
            catalog = json.load(source)
        failures = []
        for problem in catalog:
            for language in ("javascript", "python"):
                results = run(opts.image, language, problem["solutions"][language], problem["functionName"], [test["args"] for test in problem["tests"]])
                for test, result in zip(problem["tests"], results, strict=True):
                    if result["error"] or result["timeout"] or result["actual"] != test["expected"]:
                        failures.append((problem["id"], language, test["id"], result["error"] or "incorrect result"))
                print("CHECK", problem["id"], language, flush=True)
        if failures:
            print("Reference verification failures:", json.dumps(failures), file=sys.stderr)
            return 1
        print("PASS all reference solutions:", len(catalog), "exercises in 2 languages", flush=True)
    print("PASS", passed, "container integration and isolation checks", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
