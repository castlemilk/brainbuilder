"""Read-only exact export and hosted-route checks for optional intuition games."""
import argparse
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]


def verify(base_url, static_only=False):
    local = (ROOT / "apps/web/public/learning/algorithm-intuition.json").read_bytes()
    with urlopen(base_url + "/learning/algorithm-intuition.json", timeout=20) as response:
        assert response.headers.get_content_type() == "application/json"
        assert response.headers.get("X-Content-Type-Options") == "nosniff"
        actual = response.read(2_000_000)
    assert actual == local, "Hosted intuition export differs from reviewed bytes"
    document = json.loads(actual)
    assembly = json.loads((ROOT / "content-studio/runs/algorithm-intuition-20261006/assembly.json").read_text())
    assert [{k: v for k, v in topic.items() if k != "paths"} for topic in document["topics"]] == assembly["reviewedMaterial"]["topics"]
    assert document["publicCatalogHash"] == hashlib.sha256((ROOT / "packages/learning-model/src/coding-public-catalog.json").read_bytes()).hexdigest()
    topics = document["topics"]
    assert len(topics) == 10 and len({topic["id"] for topic in topics}) == 10
    assert sum(len(topic["puzzles"]) for topic in topics) == 30
    sources = {source["id"] for source in document["sources"]}
    for topic in topics:
        assert all(topic[field] for field in ["eli5", "bridge", "analogyLimit", "objective", "takeaway"])
        assert set(topic["sourceIds"]) <= sources
        assert [puzzle["level"] for puzzle in topic["puzzles"]] == ["guided", "apply", "transfer"]
        for puzzle in topic["puzzles"]:
            ids = {tile["id"] for tile in puzzle["board"]["tiles"]}
            assert set(puzzle["answer"]) <= ids and puzzle["answer"]
            assert puzzle["hint"] and puzzle["explanation"] and puzzle["misconception"]
    routes = sorted({"/courses/algorithms-data-structures", *(path for topic in topics for path in topic["paths"])})
    for route in routes:
        with urlopen(base_url + route, timeout=20) as response:
            assert response.headers.get_content_type() == "text/html", route
            assert b'id="root"' in response.read(100_000), route
    if not static_only:
        with urlopen(base_url + "/api/code/health", timeout=20) as response:
            assert json.load(response)["ready"] is True
    print(f"Verified 10 public intuition games, 30 decision boards and {len(routes)} hosted routes; SHA-256 {hashlib.sha256(actual).hexdigest()}.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default="https://brainbuilder.apps.deephost.benebsworth.com")
    parser.add_argument("--static-only", action="store_true")
    args = parser.parse_args()
    verify(args.base_url.rstrip("/"), args.static_only)
