"""Trusted I/O adapter inside a disposable container. No expected answers here.

JavaScript and Python are run as they are. Java, C++ and Go are compiled once
with what `languages/prepare.sh` left in the image, then run once per case.

The API compares outputs, discards all hidden-case diagnostics, and owns the
deadline. Container isolation is the security boundary; these process limits
also contain accidental fork/output loops and deterministic per-case timeouts.
"""
import base64
import fcntl
import glob
import json
import os
import re
import resource
import selectors
import signal
import subprocess
import time

MARKER = "\x1eBRAINBUILDER_RESULT:"
CASE_SECONDS = 3.0
OUTPUT_LIMIT = 16384
# A compiled answer is compiled once, before its first case. Everything has to fit in the batch.
COMPILE_SECONDS = 12.0
BATCH_SECONDS = 22.0
WORK = os.environ.pop("BRAINBUILDER_WORK", "/tmp")
KIT = os.environ.pop("BRAINBUILDER_KIT", "/opt/brainbuilder/languages")


def limits(cpu=2, file_size=1024 * 1024):
    resource.setrlimit(resource.RLIMIT_CPU, (cpu, cpu))
    # This limit counts a kernel UID across containers, including threads.
    # The dedicated worker UID avoids collisions with unrelated services.
    resource.setrlimit(resource.RLIMIT_NPROC, (128, 128))
    resource.setrlimit(resource.RLIMIT_NOFILE, (64, 64))
    resource.setrlimit(resource.RLIMIT_FSIZE, (file_size, file_size))
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))


def supervise(command, extra, seconds, prepare, keep=()):
    """Runs one untrusted process to its end, or to the first limit it meets."""
    env = {"PATH": "/usr/local/bin:/usr/bin:/bin", "HOME": WORK, "TMPDIR": WORK, "PYTHONDONTWRITEBYTECODE": "1", **extra}
    child = subprocess.Popen(command, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=env, start_new_session=True, preexec_fn=prepare, pass_fds=keep)
    selector = selectors.DefaultSelector()
    selector.register(child.stdout, selectors.EVENT_READ, "stdout")
    selector.register(child.stderr, selectors.EVENT_READ, "stderr")
    streams = {"stdout": bytearray(), "stderr": bytearray()}
    started = time.monotonic()
    error = ""
    timeout = False
    try:
        while selector.get_map():
            if len(glob.glob('/proc/[0-9]*/task/[0-9]*')) > 32:
                error = "Process limit exceeded."
                break
            if time.monotonic() - started > seconds:
                timeout = True
                error = "Time limit exceeded."
                break
            for key, _ in selector.select(timeout=0.05):
                chunk = os.read(key.fileobj.fileno(), 4096)
                if not chunk:
                    selector.unregister(key.fileobj)
                    continue
                streams[key.data].extend(chunk)
                if sum(map(len, streams.values())) > OUTPUT_LIMIT:
                    error = "Output limit exceeded."
                    break
            if error:
                break
    finally:
        try:
            os.killpg(child.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
        child.wait()
        # Also remove descendants that escaped the original process group.
        # A worker has its own PID namespace and a dedicated non-root UID.
        for entry in glob.glob('/proc/[0-9]*'):
            pid = int(entry.rsplit('/', 1)[-1])
            if pid == os.getpid():
                continue
            try:
                if os.stat(entry).st_uid == os.getuid():
                    os.kill(pid, signal.SIGKILL)
            except (ProcessLookupError, FileNotFoundError, PermissionError):
                pass
        selector.close()
        child.stdout.close()
        child.stderr.close()
    return streams["stdout"].decode("utf-8", errors="replace"), streams["stderr"].decode("utf-8", errors="replace"), error, timeout, child.returncode


def execute(command, args, keep=()):
    stdout, stderr, error, timeout, code = supervise(command, {"TEST_ARGS": json.dumps(args)}, CASE_SECONDS, limits, keep)
    result = {"actual": None, "stdout": "", "error": error, "timeout": timeout}
    if error:
        return result
    position = stdout.rfind(MARKER)
    if position < 0:
        if code == -signal.SIGXCPU or code == -signal.SIGKILL:
            return {**result, "error": "Time limit exceeded.", "timeout": True}
        result["error"] = stderr[-1024:].strip() or STOPPED.get(-code) or "The function did not return a JSON value."
        return result
    try:
        actual = json.loads(stdout[position + len(MARKER):].strip())
        # Strict finite JSON; Python's default parser accepts Infinity/NaN.
        json.dumps(actual, allow_nan=False)
        result["actual"] = actual
        result["stdout"] = stdout[:position][-4096:]
    except (ValueError, TypeError):
        result["error"] = "Return a finite JSON value."
    return result


STOPPED = {signal.SIGSEGV: "It used something that wasn't there, or called itself too many times.", signal.SIGABRT: "It stopped itself part way.", signal.SIGFPE: "It divided by zero."}


class Refused(Exception):
    """The compiler said no. What it said is about the learner's own code and nothing else."""


def build(command, extra=None):
    # Compilers need longer and write bigger files than an answer may. Memory, processes and the network stay as they are.
    stdout, stderr, error, timeout, code = supervise(command, extra or {}, COMPILE_SECONDS, lambda: limits(cpu=10, file_size=12 * 1024 * 1024))
    if timeout:
        raise Refused("It took too long to compile.")
    # A flood of complaints is still a complaint, and the first is the one to read.
    if error and "Output limit" not in error:
        raise Refused(error)
    if code or error:
        raise Refused(complaint(stdout + stderr))


def complaint(text):
    lines = [line for line in text.replace(WORK + "/", "").splitlines() if line.strip() and not line.startswith(("Picked up ", "Note: "))]
    first = next((i for i, line in enumerate(lines) if re.search(r"error|:\d+:\d+:", line)), 0)
    return "\n".join(lines[first:first + 6])[:900] or "It didn't compile."


def write(name, text):
    path = os.path.join(WORK, name)
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(text)
    return path


def java(code, function):
    # The imports share the first line with the code, so every line keeps its number.
    source = write("Solution.java", "import java.util.*; import java.util.function.*; import java.util.stream.*; " + code)
    small = ["-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-XX:-UsePerfData", "-Xshare:auto", "-XX:CICompilerCount=1"]
    out = os.path.join(WORK, "classes")
    build(["javac", "-J-Xmx88m", *["-J" + one for one in small], "-proc:none", "-nowarn", "-g:lines,source", "-d", out, source])
    return ["java", *small, "-Xmx80m", "-Xss2m", "-cp", KIT + "/java:" + out, "Harness", function], ()


CPP_PIECES = {
    "Node": """namespace bench { inline Node* take(const Json& one, Want<Node*>) { if (one.kind == Json::null) return nullptr; Node* made = new Node{}; made->value = (int)one["value"].whole; made->left = take(one["left"], Want<Node*>{}); made->right = take(one["right"], Want<Node*>{}); return made; }
inline void say(Out& out, const Node* one, int deep = 0) { if (deep > 200) throw runtime_error("The answer goes round in a circle, or is nested too deep."); if (!one) { out << "null"; return; } out << "{\\"value\\":" << one->value << ",\\"left\\":"; say(out, one->left, deep + 1); out << ",\\"right\\":"; say(out, one->right, deep + 1); out << "}"; }
inline void say(Out& out, Node* one) { say(out, (const Node*)one, 0); } }""",
    "Links": """namespace bench { inline Links take(const Json& one, Want<Links>) { Links made; made.values = take(one["values"], Want<vector<int>>{}); made.next = take(one["next"], Want<vector<int>>{}); made.head = take(one["head"], Want<int>{}); return made; }
inline void say(Out& out, const Links& one) { out << "{\\"values\\":"; say(out, one.values); out << ",\\"next\\":["; for (size_t i = 0; i < one.next.size(); i++) { if (i) out << ","; link(out, one.next[i]); } out << "],\\"head\\":"; link(out, one.head); out << "}"; } }""",
    "Op": """namespace bench { inline Op take(const Json& one, Want<Op>) { Op made; made.name = one.items[0].word; for (size_t i = 1; i < one.items.size(); i++) made.values.push_back((int)one.items[i].whole); return made; } }""",
    "Run": """namespace bench { inline void say(Out& out, const Run& one) { out << "["; say(out, one.letter); out << ","; say(out, one.count); out << "]"; } }""",
}


def sealed(path):
    """Hands a finished program over as an open file. The scratch space stays unable to run anything."""
    held = os.memfd_create("answer", os.MFD_CLOEXEC | os.MFD_ALLOW_SEALING)
    with open(path, "rb") as source:
        while chunk := source.read(1 << 16):
            os.write(held, chunk)
    os.fchmod(held, 0o500)
    fcntl.fcntl(held, fcntl.F_ADD_SEALS, fcntl.F_SEAL_WRITE | fcntl.F_SEAL_GROW | fcntl.F_SEAL_SHRINK | fcntl.F_SEAL_SEAL)
    ready = os.open("/proc/self/fd/%d" % held, os.O_RDONLY)
    os.close(held)
    os.remove(path)
    return ["/proc/self/fd/%d" % ready], (ready,)


def cpp(code, function):
    pieces = [text for name, text in CPP_PIECES.items() if re.search(r"^\s*struct\s+" + name + r"\b", code, re.M)]
    source = write("answer.cpp", '#include "bench.hpp"\n#line 1 "answer.cpp"\n' + code + '\n#line 1 "bench"\n' + "\n".join(pieces) + "\nint main() { return bench::answer(" + function + "); }\n")
    program = os.path.join(WORK, "answer")
    build(["g++", "-std=c++17", "-O1", "-D_GLIBCXX_ASSERTIONS", "-fdiagnostics-color=never", "-fmax-errors=3", "-fno-diagnostics-show-caret", "-w", "-I", KIT + "/cpp", "-o", program, source])
    return sealed(program)


GO_PACKAGES = {name.rsplit("/", 1)[-1]: name for name in ("bufio", "bytes", "cmp", "container/heap", "errors", "fmt", "maps", "math", "math/bits", "math/rand", "slices", "sort", "strconv", "strings", "unicode", "unicode/utf8")}


def go(code, function):
    # Answers may leave out the package and import lines, or keep their own. Blank lines stand in for them, so every line keeps its number.
    asked = {}

    def lift(found):
        for name, path in re.findall(r'(?:([\w.]+)[ \t]+)?"([^"]+)"', found.group(0)):
            asked[path] = name
        return "\n" * found.group(0).count("\n")

    body = re.sub(r"^\s*package\s+\w+[ \t]*;?", lambda found: "\n" * found.group(0).count("\n"), code, count=1)
    body = re.sub(r'^import\s*(?:\([^)]*\)|(?:[\w.]+[ \t]+)?"[^"\n]+")', lift, body, flags=re.M)
    used = {path: "" for name, path in GO_PACKAGES.items() if re.search(r"\b" + name + r"\.[A-Z]", body)}
    program, archive = os.path.join(WORK, "answer"), os.path.join(WORK, "answer.a")
    main = write("bench.go", 'package main; import bench "brainbuilder/bench"; func main() { bench.Run(' + function + ") }\n")
    small = {"GOMAXPROCS": "1", "GOGC": "40", "GOMEMLIMIT": "110MiB"}
    for attempt in range(2):
        named = "".join("import %s %s; " % (name, json.dumps(path)) for path, name in {**used, **asked}.items())
        source = write("answer.go", "package main; " + named + "\n//line answer.go:1:1\n" + body + "\n")
        try:
            build([KIT + "/go/compile", "-p", "main", "-complete", "-lang=go1.22", "-c=1", "-importcfg", KIT + "/go/importcfg", "-o", archive, source, main], small)
            break
        except Refused as refused:
            # A name of their own can look like a package. Leave out any we added that turned out not to be one.
            spare = [path for path in used if '"%s" imported' % path in str(refused)]
            if attempt or not spare:
                raise
            for path in spare:
                del used[path]
    build([KIT + "/go/link", "-s", "-w", "-buildmode=exe", "-importcfg", KIT + "/go/importcfg", "-o", program, archive], small)
    os.remove(archive)
    return sealed(program)


COMPILED = {"java": java, "cpp": cpp, "go": go}


def main():
    # After each case this ends every process of its own user. In a container that's only the answer's leftovers.
    # Anywhere else it's everything you're running, so refuse to start unless this is a PID namespace of our own.
    if os.getpid() != 1:
        raise SystemExit("This only runs as the first process in its own container.")
    deadline = time.monotonic() + BATCH_SECONDS
    request = json.loads(base64.b64decode(os.environ.pop("BRAINBUILDER_INPUT")))
    code = request["code"]
    function = request["functionName"]
    if request["language"] == "javascript":
        wrapper = "\n;Promise.resolve().then(() => " + function + "(...JSON.parse(process.env.TEST_ARGS))).then(value => { const encoded = JSON.stringify(value, (_, part) => { if ((typeof part === 'number' && !Number.isFinite(part)) || ['undefined', 'function', 'symbol'].includes(typeof part)) throw new Error('Return only finite JSON values.'); return part; }); process.stdout.write(" + json.dumps(MARKER) + " + encoded); }).catch(error => { process.stderr.write(String(error && error.stack || error)); process.exitCode = 1; });\n"
        command, keep = ["node", "--max-old-space-size=96", write("submission.js", code + wrapper)], ()
    elif request["language"] == "python":
        wrapper = "\n\nimport json as _bb_json, os as _bb_os\n_bb_value = " + function + "(*_bb_json.loads(_bb_os.environ['TEST_ARGS']))\nprint(" + repr(MARKER) + " + _bb_json.dumps(_bb_value, allow_nan=False))\n"
        command, keep = ["python3", "-I", "-B", write("submission.py", code + wrapper)], ()
    else:
        try:
            command, keep = COMPILED[request["language"]](code, function)
        except Refused as refused:
            print(json.dumps([{"actual": None, "error": str(refused), "stdout": "", "timeout": False, "refused": True} for _ in request["args"]], separators=(",", ":")))
            return
    outputs = []
    for args in request["args"]:
        if time.monotonic() > deadline:
            outputs.append({"actual": None, "error": "Submission time limit exceeded.", "stdout": "", "timeout": True})
        else:
            outputs.append(execute(command, args, keep))
    print(json.dumps(outputs, separators=(",", ":"), allow_nan=False))


if __name__ == "__main__":
    main()
