#!/usr/bin/env python3
"""Check published walkthrough media and existing app/API routes over HTTP."""
import argparse
import json
import math
from pathlib import Path
import re
import urllib.request
import urllib.error

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--origin", default="https://brainbuilder.apps.deephost.benebsworth.com")
    parser.add_argument("--static-only", action="store_true", help="Verify a local static container before it has Gateway API routes")
    parser.add_argument("--require-audio", action="store_true", help="Require verified ComfyUI speech-recognition assets for all three videos")
    args = parser.parse_args()
    origin = args.origin.rstrip("/")
    expected = json.loads((ROOT / "packages/learning-model/src/coding-video-catalog.json").read_text())
    assert len(expected["videos"]) == 3, "Review the complete three-video catalog before verifying release"

    def fetch(path, headers=None, data=None):
        request = urllib.request.Request(origin + path, headers=headers or {}, data=data)
        with urllib.request.urlopen(request, timeout=20) as response:
            return response.status, response.headers, response.read()

    status, _, manifest = fetch("/videos/manifest.json")
    assert status == 200 and json.loads(manifest) == expected, "Published video manifest differs from reviewed catalog"
    print("PASS published three-video manifest", flush=True)
    for video in expected["videos"]:
        movie = ROOT / "apps/web/public" / video["src"].lstrip("/")
        status, headers, sample = fetch(video["src"], {"Range": "bytes=0-1023"})
        assert status == 206 and headers.get_content_type() == "video/mp4"
        match = re.fullmatch(r"bytes 0-1023/(\d+)", headers.get("Content-Range", ""))
        assert match and int(match.group(1)) == movie.stat().st_size
        # A valid 206 + Content-Range is authoritative; nginx omits the
        # optional Accept-Ranges header on some partial responses.
        assert len(sample) == 1024
        with movie.open("rb") as source:
            assert sample == source.read(1024), "Published media differs from reviewed MP4"
        status, headers, captions = fetch(video["captions"])
        assert status == 200 and headers.get_content_type() == "text/vtt" and captions.startswith(b"WEBVTT")
        local_captions = ROOT / "apps/web/public" / video["captions"].lstrip("/")
        assert captions == local_captions.read_bytes()
        status, headers, poster = fetch(video["poster"])
        assert status == 200 and headers.get_content_type() == "image/jpeg" and poster.startswith(b"\xff\xd8")
        status, _, transcript = fetch(video["transcript"])
        assert status == 200 and len(transcript) > 100
        status, headers, watch = fetch(video["watchUrl"])
        assert status == 200 and headers.get_content_type() == "text/html"
        assert b"<video" in watch and b"<track" in watch and b"data-seek" in watch
        audio = video.get("audioTranscript")
        if args.require_audio:
            assert audio, "Video has no recognized audio transcript: " + video["problemId"]
        if audio:
            assert audio["sourceMediaHash"] == video["mediaHash"]
            assert abs(audio["durationSeconds"] - video["durationSeconds"]) <= 0.5
            formats = {"src": "text/plain", "json": "application/json", "captions": "text/vtt", "srt": "text/plain"}
            recognized = {}
            for field, content_type in formats.items():
                path = audio[field]
                assert path.startswith("/videos/" + video["problemId"] + "/") and ".." not in path
                status, headers, body = fetch(path)
                assert status == 200 and headers.get_content_type() == content_type, (path, headers.get_content_type())
                assert headers.get("X-Content-Type-Options") == "nosniff"
                assert body == (ROOT / "apps/web/public" / path.lstrip("/")).read_bytes()
                recognized[field] = body
            record = json.loads(recognized["json"])
            assert record["schemaVersion"] == 1 and record["engine"] in ("mlx-whisper", "faster-whisper")
            assert record["engine"] == audio["engine"] and record["model"]["name"] == audio["model"]
            assert record["sourceMediaHash"] == video["mediaHash"] and record["segments"] == audio["segments"]
            provenance = record["provenance"]
            assert provenance["workflow"] == "comfyui-local" and provenance["promptId"] and provenance["comfyuiVersion"]
            assert re.fullmatch(r"[a-f0-9]{64}", provenance["workflowHash"])
            assert re.fullmatch(r"[a-f0-9]{64}", provenance["sourceAudioHash"])
            assert audio["segments"] and recognized["captions"].startswith(b"WEBVTT")
            assert b" --> " in recognized["captions"] and b" --> " in recognized["srt"]
            previous = 0.0
            for index, segment in enumerate(audio["segments"], 1):
                start, end = segment["startSeconds"], segment["endSeconds"]
                assert all(isinstance(t, (int, float)) and not isinstance(t, bool) and math.isfinite(t) for t in (start, end))
                assert segment["id"] == index and previous <= start < end <= video["durationSeconds"] + 0.05
                assert segment["text"].strip()
                previous = end
            assert b"audio-transcript.txt" in watch and b"audio-captions.vtt" in watch and b"audio-captions.srt" in watch
            print("PASS", video["problemId"], "recognized text/JSON/VTT/SRT, Comfy provenance and ordered timestamps", flush=True)
        status, _, spa = fetch("/practice/" + video["problemId"])
        assert status == 200 and b'<div id="root"></div>' in spa
        print("PASS", video["problemId"], "MP4/ranges, captions, poster, transcript, watch page and SPA", flush=True)
    try:
        fetch("/videos/not-a-published-video/audio-transcript.txt")
        raise AssertionError("Missing transcript unexpectedly served HTML or content")
    except urllib.error.HTTPError as error:
        assert error.code == 404
    print("PASS missing media returns 404", flush=True)
    if not args.static_only:
        status, _, health = fetch("/api/code/health")
        assert status == 200 and json.loads(health)["ready"] is True
        status, _, home = fetch("/brainbuilder.learning.v1.LearningService/GetLearningHome", {"Content-Type": "application/json", "Connect-Protocol-Version": "1"}, b"{}")
        assert status == 200 and json.loads(home)["topics"]
        print("PASS runner readiness and learning RPC", flush=True)
    print("PASS published solution videos", flush=True)


if __name__ == "__main__":
    main()
