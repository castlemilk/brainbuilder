"""Read-only checks of reviewed public DP curriculum bytes and hosted routes."""
import argparse
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]

def verify(base_url, static_only=False):
    local = (ROOT / "apps/web/public/learning/dynamic-programming.json").read_bytes()
    with urlopen(base_url + "/learning/dynamic-programming.json", timeout=20) as response:
        assert response.headers.get_content_type() == "application/json"
        actual = response.read(2_000_000)
    assert actual == local, "Hosted curriculum differs from reviewed local export"
    document = json.loads(actual)
    assert document["courseId"] == "dynamic-programming"
    assert document["catalogHash"] == hashlib.sha256((ROOT / "packages/learning-model/src/coding-public-catalog.json").read_bytes()).hexdigest()
    lessons = document["lessons"]
    assert len(lessons) == 16
    ids = {lesson["id"] for lesson in lessons}
    assert len(ids) == 16 and len(document["stages"]) == 4
    assert sum(len(lesson["challenges"]) for lesson in lessons) == 48
    for lesson in lessons:
        assert all(prerequisite in ids for prerequisite in lesson["prerequisites"])
        assert lesson["javascript"] and lesson["python"] and len(lesson["trace"]) >= 4
        assert [challenge["level"] for challenge in lesson["challenges"]] == ["guided", "apply", "transfer"]
        assert all(challenge["hints"] and challenge["solution"] for challenge in lesson["challenges"])
    required = {"fibonacci-value", "maximum-subarray", "fewest-coins", "obstacle-paths", "zero-one-knapsack", "word-segmentation", "common-subsequence", "edit-distance"}
    assert required <= {item["problemId"] for item in document["coverage"]}
    routes = [document["path"], *[lesson["path"] for lesson in lessons]]
    for route in routes:
        with urlopen(base_url + route, timeout=20) as response:
            assert response.headers.get_content_type() == "text/html", route
            assert b'id="root"' in response.read(100_000), route
    if not static_only:
        with urlopen(base_url + "/api/code/health", timeout=20) as response:
            assert json.load(response)["ready"] is True
    print(f"Verified 16 public DP lessons, 48 graded challenges, {len(document['coverage'])} code links, and 17 SPA routes.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default="https://brainbuilder.apps.deephost.benebsworth.com")
    parser.add_argument("--static-only", action="store_true")
    args = parser.parse_args()
    verify(args.base_url.rstrip("/"), args.static_only)
