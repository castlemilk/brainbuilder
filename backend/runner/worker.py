"""Trusted I/O adapter inside a disposable container. No expected answers here.

The API compares outputs, discards all hidden-case diagnostics, and owns the
deadline. Container isolation is the security boundary; these process limits
also contain accidental fork/output loops and deterministic per-case timeouts.
"""
import base64
import glob
import json
import os
import resource
import selectors
import signal
import subprocess
import time

MARKER = "\x1eBRAINBUILDER_RESULT:"
CASE_SECONDS = 3.0
OUTPUT_LIMIT = 16384


def limits():
    resource.setrlimit(resource.RLIMIT_CPU, (2, 2))
    # This limit counts a kernel UID across containers, including threads.
    # The dedicated worker UID avoids collisions with unrelated services.
    resource.setrlimit(resource.RLIMIT_NPROC, (128, 128))
    resource.setrlimit(resource.RLIMIT_NOFILE, (64, 64))
    resource.setrlimit(resource.RLIMIT_FSIZE, (1024 * 1024, 1024 * 1024))
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))


def execute(command, args):
    env = {"PATH": "/usr/local/bin:/usr/bin:/bin", "HOME": "/tmp", "PYTHONDONTWRITEBYTECODE": "1", "TEST_ARGS": json.dumps(args)}
    child = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=env, start_new_session=True, preexec_fn=limits)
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
            if time.monotonic() - started > CASE_SECONDS:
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
    stdout = streams["stdout"].decode("utf-8", errors="replace")
    stderr = streams["stderr"].decode("utf-8", errors="replace")
    result = {"actual": None, "stdout": "", "error": error, "timeout": timeout}
    if error:
        return result
    position = stdout.rfind(MARKER)
    if position < 0:
        result["error"] = stderr[-1024:] or "The function did not return a JSON value."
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


def main():
    request = json.loads(base64.b64decode(os.environ.pop("BRAINBUILDER_INPUT")))
    code = request["code"]
    function = request["functionName"]
    if request["language"] == "javascript":
        wrapper = "\n;Promise.resolve().then(() => " + function + "(...JSON.parse(process.env.TEST_ARGS))).then(value => { const encoded = JSON.stringify(value, (_, part) => { if ((typeof part === 'number' && !Number.isFinite(part)) || ['undefined', 'function', 'symbol'].includes(typeof part)) throw new Error('Return only finite JSON values.'); return part; }); process.stdout.write(" + json.dumps(MARKER) + " + encoded); }).catch(error => { process.stderr.write(String(error && error.stack || error)); process.exitCode = 1; });\n"
        path = "/tmp/submission.js"
        command = ["node", "--max-old-space-size=96", path]
    else:
        wrapper = "\n\nimport json as _bb_json, os as _bb_os\n_bb_value = " + function + "(*_bb_json.loads(_bb_os.environ['TEST_ARGS']))\nprint(" + repr(MARKER) + " + _bb_json.dumps(_bb_value, allow_nan=False))\n"
        path = "/tmp/submission.py"
        command = ["python3", "-I", "-B", path]
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(code + wrapper)
    outputs = []
    deadline = time.monotonic() + 22
    for args in request["args"]:
        if time.monotonic() > deadline:
            outputs.append({"actual": None, "error": "Submission time limit exceeded.", "stdout": "", "timeout": True})
        else:
            outputs.append(execute(command, args))
    print(json.dumps(outputs, separators=(",", ":"), allow_nan=False))


if __name__ == "__main__":
    main()
