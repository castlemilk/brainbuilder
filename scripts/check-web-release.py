"""Check the public web release, its video service and both grading outcomes."""
import json
import os
from urllib.request import Request, urlopen

SITE = "https://gamma-systems-pty-ltd-brainbuilder.apps.deephost.benebsworth.com"
API = "https://brainbuilder.apps.deephost.benebsworth.com"
# DeepHost answers the health probe before it looks up the app or release.
with urlopen(SITE + "/healthz", timeout=45) as health:
    assert health.geturl() == SITE + "/healthz"
    assert health.status == 200 and health.read().strip() == b"ok"
    print("Router healthy")

revision = os.environ.get("WEB_REVISION") or os.environ["GITHUB_SHA"]
release = os.environ.get("WEB_RELEASE")

for path in ("/", "/practice/pair-indices", "/revision.txt", "/videos/pair-indices/walkthrough.mp4"):
    video = path.endswith(".mp4")
    with urlopen(Request(SITE + path, headers={"Range": "bytes=0-1023"} if video else {}), timeout=45) as res:
        assert res.geturl() == SITE + path, res.geturl()
        assert res.status == (206 if video else 200), res.status
        release = release or res.headers.get("X-Dh-Release")
        assert release and res.headers.get("X-Dh-Release") == release, path
        data = res.read()
        if video:
            assert len(data) == 1024 and res.headers.get_content_type() == "video/mp4"
        elif path == "/revision.txt":
            assert data.decode().strip() == revision
        else:
            assert b'id="root"' in data
        print(path, res.status, res.headers["X-Dh-Release"])

for expected, code in [
    ("passed", "function twoSum(a,t){const m=new Map();for(let i=0;i<a.length;i++){if(m.has(t-a[i]))return [m.get(t-a[i]),i];if(!m.has(a[i]))m.set(a[i],i)}return []}"),
    ("failed", "function twoSum(){return []}"),
]:
    payload = {"problemId": "pair-indices", "language": "javascript", "mode": "submit", "code": code}
    headers = {"Origin": SITE, "Content-Type": "application/json"}
    with urlopen(Request(API + "/api/code/run", json.dumps(payload).encode(), headers), timeout=75) as res:
        assert res.headers.get("Access-Control-Allow-Origin") in (SITE, "*")
        result = json.load(res)
        assert result["status"] == expected, result["status"]
        print("JavaScript grading", expected)
