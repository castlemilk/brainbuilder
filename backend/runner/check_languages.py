"""Runs the worked answers through `worker.py` in Java, C++ and Go, on this computer and against every public example.

    sh backend/runner/languages/prepare.sh backend/runner/languages /tmp/kit
    python3 backend/runner/check_languages.py /tmp/kit [java|cpp|go ...]

The worker ends every process of its own user after each case, so this gives it process, mount and network namespaces of
its own, the worker's own user, and scratch space that can't run anything. With cgroups to hand it has the container's
memory too. It checks the adapters, the messages and the limits. `verify.py` checks the container itself.
Needs root on Linux, Node 22 for the answers, and a JDK and g++ to run them.
"""
import atexit
import base64
import json
import os
import pathlib
import shutil
import subprocess
import sys
import time

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
READ = """
import { readFileSync } from "node:fs";
const at = "%s/packages/courseware/src/answers/";
const { open } = await import(at + "book.ts"), problems = JSON.parse(readFileSync("%s/packages/learning-model/src/coding-public-catalog.json", "utf8"));
const names = Object.fromEntries(problems.map((one) => [one.id, one.functionName])), out = {};
for (const language of ["java", "cpp", "go"]) out[language] = open(language, (await import(at + language + ".ts"))[language], names);
console.log(JSON.stringify({ answers: out, problems: problems.map(({ id, functionName, tests }) => ({ id, functionName, tests })) }));
"""


SCRATCH = "/tmp/brainbuilder-check"
WORKER = f"/tmp/brainbuilder-check-{os.getpid()}.py"  # Its user can't see into yours.
INSIDE = 'mount -t tmpfs -o rw,noexec,nosuid,nodev,size=16m,mode=1777 tmpfs %s && exec setpriv --reuid 61187 --regid 61187 --clear-groups --no-new-privs --bounding-set -all "$@"' % SCRATCH
CGROUPS = pathlib.Path("/sys/fs/cgroup")


def boxes():
    """The container's memory, process and processor limits, if this computer lets us make them. Cgroups come in two layouts."""
    old = (CGROUPS / "memory").is_dir()
    wanted = {"memory": {"memory.limit_in_bytes": "192M"}, "pids": {"pids.max": "32"}, "cpu": {"cpu.cfs_period_us": "100000", "cpu.cfs_quota_us": "50000"}} if old else {"": {"memory.max": "192M", "memory.swap.max": "0", "pids.max": "32", "cpu.max": "50000 100000"}}
    made = []
    try:
        for part, settings in wanted.items():
            box = CGROUPS / part / f"brainbuilder-check-{os.getpid()}"
            box.mkdir(exist_ok=True)
            for name, value in settings.items():
                (box / name).write_text(value)
            made.append(box / "cgroup.procs")
    except OSError:
        return []
    return made


def run(kit, language, code, function, args):
    given = base64.b64encode(json.dumps({"language": language, "code": code, "functionName": function, "args": args}).encode()).decode()
    env = {"PATH": os.environ["PATH"], "BRAINBUILDER_INPUT": given, "BRAINBUILDER_KIT": kit, "BRAINBUILDER_WORK": SCRATCH}
    command = ["unshare", "--pid", "--fork", "--kill-child", "--mount-proc", "--mount", "--net", "sh", "-c", INSIDE, "sh", sys.executable, "-I", "-B", WORKER]

    def enter():
        for box in BOXES:
            box.write_text(str(os.getpid()))

    done = subprocess.run(command, env=env, capture_output=True, text=True, timeout=60, preexec_fn=enter)
    if done.returncode:
        raise AssertionError(done.stderr[-1500:] or f"the worker ended with {done.returncode}")
    return json.loads(done.stdout)


# (what it shows, language, code, arguments, whether it came out as it should)
ODD = [
    ("Java says which line it couldn't read", "java", "class Solution {\n  public int check(int a) {\n    return b;\n  }\n}", [[1]], lambda r: r[0]["refused"] and "Solution.java:3" in r[0]["error"]),
    ("C++ says which line it couldn't read", "cpp", "int check(int a) {\n  return b;\n}", [[1]], lambda r: r[0]["refused"] and "answer.cpp:2" in r[0]["error"]),
    ("Go says which line it couldn't read", "go", "func check(a int) int {\n\treturn b\n}", [[1]], lambda r: r[0]["refused"] and "answer.go:2" in r[0]["error"]),
    ("Java says where it fell over", "java", "class Solution {\n  public int check(int[] a) {\n    return a[5];\n  }\n}", [[[1]]], lambda r: "ArrayIndexOutOfBounds" in r[0]["error"] and "line 3" in r[0]["error"]),
    ("C++ notices reading past the end", "cpp", "int check(vector<int> a) { return a[5]; }", [[[1]]], lambda r: bool(r[0]["error"]) and not r[0]["timeout"]),
    ("Go says why it fell over", "go", "func check(a []int) int { return a[5] }", [[[1]]], lambda r: "index out of range" in r[0]["error"]),
    ("Java that never ends", "java", "class Solution { public int check() { while (true) {} } }", [[]], lambda r: r[0]["timeout"]),
    ("C++ that never ends", "cpp", "int check() { volatile int a = 0; while (true) a = a + 1; }", [[]], lambda r: r[0]["timeout"]),
    ("Go that never ends", "go", "func check() int { for { } }", [[]], lambda r: r[0]["timeout"]),
    ("Java prints as it goes", "java", "class Solution { public int check(int a) { System.out.println(\"hello\"); return a; } }", [[4]], lambda r: r[0]["actual"] == 4 and r[0]["stdout"] == "hello\n"),
    ("C++ prints as it goes", "cpp", "int check(int a) { cout << \"hello\" << endl; return a; }", [[4]], lambda r: r[0]["actual"] == 4 and r[0]["stdout"] == "hello\n"),
    ("Go keeps its own import lines", "go", "package main\n\nimport (\n\t\"fmt\"\n\t\"sort\"\n)\n\nfunc check(a []int) []int {\n\tfmt.Println(\"hello\")\n\tsort.Ints(a)\n\treturn a\n}", [[[3, 1, 2]]], lambda r: r[0]["actual"] == [1, 2, 3] and r[0]["stdout"] == "hello\n"),
    ("Go with a name that looks like a package", "go", "type box struct{ Head int }\n\nfunc check(a int) int {\n\theap := box{a}\n\treturn heap.Head\n}", [[7]], lambda r: r[0]["actual"] == 7),
    ("Go can't reach for the network", "go", "import \"net\"\n\nfunc check() int { _, err := net.Dial(\"tcp\", \"1.1.1.1:80\"); if err != nil { return 1 }; return 0 }", [[]], lambda r: r[0].get("refused")),
    ("C++ that compiles for ever", "cpp", "template <int N> struct F { static const int v = F<N - 1>::v + F<N - 2>::v; };\nint check() { return F<1000000>::v; }", [[]], lambda r: r[0].get("refused")),
    ("C++ with a dividing slip", "cpp", "int check(int a) { return 5 / a; }", [[0]], lambda r: "divided by zero" in r[0]["error"]),
]


BOXES = []


def worked_book():
    read = subprocess.run(["node", "--experimental-strip-types", "--no-warnings", "--input-type=module", "-e", READ % (ROOT, ROOT)], capture_output=True, text=True, check=True)
    return json.loads(read.stdout)


def worked_answers():
    return worked_book()["answers"]


def main():
    global BOXES
    BOXES = boxes()
    print("192 MiB, 32 processes and half a processor, as in the container." if BOXES else "No memory or processor limit: this computer won't make a cgroup.", flush=True)
    os.makedirs(SCRATCH, exist_ok=True)
    shutil.copyfile(HERE / "worker.py", WORKER)
    os.chmod(WORKER, 0o644)
    atexit.register(os.remove, WORKER)
    kit, wanted = sys.argv[1], sys.argv[2:] or ["java", "cpp", "go"]
    book, bad = worked_book(), 0
    for language in wanted:
        right = total = 0
        slowest = 0.0
        for problem in book["problems"]:
            started = time.monotonic()
            results = run(kit, language, book["answers"][language][problem["id"]]["answer"], problem["functionName"], [test["args"] for test in problem["tests"]])
            slowest = max(slowest, time.monotonic() - started)
            for test, result in zip(problem["tests"], results, strict=True):
                total += 1
                if result["error"] or result["actual"] != test["expected"]:
                    bad += 1
                    print(language, problem["id"], result["error"] or f"gave {json.dumps(result['actual'])[:80]}, not {json.dumps(test['expected'])[:80]}", flush=True)
                else:
                    right += 1
        print(f"{language}: {right} of {total} examples right, slowest problem {slowest:.1f} s", flush=True)
        for label, _, code, args, good in (one for one in ODD if one[1] == language):
            result = run(kit, language, code, "check", args)
            if good(result):
                print("  as it should:", label, flush=True)
            else:
                bad += 1
                print("  NOT as it should:", label, json.dumps(result)[:400], flush=True)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
