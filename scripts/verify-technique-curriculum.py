#!/usr/bin/env python3
"""Verify the published, source-backed curriculum against the reviewed local export."""
import argparse
import hashlib
import json
from pathlib import Path
import urllib.request

ROOT = Path(__file__).resolve().parents[1]


def verify(base_url, static_only=False):
    expected_bytes = (ROOT / "apps/web/public/learning/coding-techniques.json").read_bytes()
    with urllib.request.urlopen(base_url + "/learning/coding-techniques.json", timeout=20) as response:
        actual_bytes = response.read(2_000_001)
        assert response.headers.get_content_type() == "application/json", "Curriculum JSON MIME type"
    assert len(actual_bytes) <= 2_000_000, "Bounded curriculum size"
    assert actual_bytes == expected_bytes, "Published curriculum differs from current authored bytes"
    document = json.loads(actual_bytes)
    public_catalog = (ROOT / "packages/learning-model/src/coding-public-catalog.json").read_bytes()
    assert document["catalogHash"] == hashlib.sha256(public_catalog).hexdigest(), "Public exercise provenance"
    public_ids = {problem["id"] for problem in json.loads(public_catalog)}
    assert len(document["lessons"]) == 45, "All technique lessons"
    extensions = {"technique-dfs-bfs-choice", "technique-red-black-insertion", "technique-segment-tree"}
    assert {entry["problemId"] for entry in document["coverage"]} == public_ids, "Every public exercise covered"
    known_lesson_ids = {lesson["id"] for lesson in document["lessons"]}
    supporting_ids = {"linear-search", "jump-search", "bubble-sort", "merge-sort", "quick-sort"}
    assert all(entry["lessonIds"] and set(entry["lessonIds"]) <= known_lesson_ids | supporting_ids for entry in document["coverage"]), "Coverage links resolve"
    for lesson in document["lessons"]:
        assert lesson["javascript"] and lesson["python"] and lesson["steps"] and lesson["check"]["options"], lesson["id"]
        if lesson["id"] in extensions:
            assert len(lesson["challenges"]) == 2 and lesson["diagram"] and lesson["comparison"], lesson["id"]
    assert extensions <= known_lesson_ids, "New graph/tree/range lessons"
    for suffix in ["/practice", "/courses/algorithms-data-structures"] + [lesson["path"] for lesson in document["lessons"]]:
        with urllib.request.urlopen(base_url + suffix, timeout=20) as response:
            body = response.read(131073)
            assert response.headers.get_content_type() == "text/html" and b'<div id="root"' in body, suffix
    if not static_only:
        with urllib.request.urlopen(base_url + "/api/code/health", timeout=20) as response:
            health = json.load(response)
            assert health["ready"], "Existing execution engine ready"
    suffix = "" if static_only else " and execution readiness"
    print(f"Verified {len(document['lessons'])} complete public lessons, {len(public_ids)} exercise mappings, {len(document['lessons']) + 2} SPA routes{suffix}.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default="https://brainbuilder.apps.deephost.benebsworth.com")
    parser.add_argument("--static-only", action="store_true", help="Validate a static container; hosted verification still checks API readiness by default")
    args = parser.parse_args()
    verify(args.base_url.rstrip("/"), args.static_only)
