#!/usr/bin/env python3
"""Transcribe released audio locally or publish a completed ComfyUI STT job."""
import argparse
import hashlib
import importlib.util
import json
import math
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "apps/web/public/videos"
WORK = ROOT / "video-studio/work/transcripts"


def load_module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def engine_module():
    return load_module("brainbuilder_transcription", ROOT / "video-studio/comfy/custom_nodes/brainbuilder_stt/transcription.py")


def builder_module():
    return load_module("brainbuilder_video_builder", ROOT / "scripts/build-coding-videos.py")


def sha(path):
    checksum = hashlib.sha256()
    with Path(path).open("rb") as stream:
        while data := stream.read(1024 * 1024):
            checksum.update(data)
    return checksum.hexdigest()


def metadata_for(problem):
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", problem):
        raise ValueError("Exercise must be a safe problem ID")
    path = MEDIA / problem / "metadata.json"
    item = json.loads(path.read_text())
    if item["problemId"] != problem or item["mediaHash"] != sha(path.parent / "walkthrough.mp4"):
        raise ValueError("The video changed; render and review its metadata before transcription")
    return item


def extract_audio(problem):
    item = metadata_for(problem)
    destination = WORK / problem
    destination.mkdir(parents=True, exist_ok=True)
    path = destination / "source-audio.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(MEDIA / problem / "walkthrough.mp4"), "-map", "0:a:0", "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(path)], check=True, timeout=120)
    record = {"sourceMediaHash": item["mediaHash"], "sourceAudioHash": sha(path), "format": "16 kHz mono PCM WAV"}
    (destination / "source.json").write_text(json.dumps(record, indent=2) + "\n")
    print(f"Extracted released audio: {problem}", flush=True)
    return path


def validate_record(record, duration):
    if record.get("schemaVersion") != 1 or record.get("engine") not in {"mlx-whisper", "faster-whisper"}:
        raise ValueError("Expected a local Whisper transcription record")
    model = record.get("model", {})
    if not isinstance(model, dict) or not isinstance(model.get("name"), str) or not model["name"]:
        raise ValueError("Transcription requires model provenance")
    measured = record.get("durationSeconds")
    if isinstance(measured, bool) or not isinstance(measured, (int, float)) or not math.isfinite(measured) or abs(duration - measured) > .5:
        raise ValueError("Transcribed audio duration differs from the released video")
    previous = 0.0
    segments = record.get("segments")
    if not isinstance(segments, list) or not segments or len(segments) > 10000:
        raise ValueError("Spoken walkthrough requires nonempty recognized segments")
    for index, segment in enumerate(segments, 1):
        start, end = segment.get("startSeconds"), segment.get("endSeconds")
        if any(isinstance(t, bool) or not isinstance(t, (int, float)) or not math.isfinite(t) for t in (start, end)):
            raise ValueError("Transcript timestamps must be finite numbers")
        if segment.get("id") != index or not previous <= start < end <= duration + .05:
            raise ValueError("Transcript IDs/timestamps must be ordered and within the video")
        text = segment.get("text")
        if not isinstance(text, str) or not text.strip() or len(text) > 10000:
            raise ValueError("Recognized segments require readable text")
        previous = end


def comparison_report(authored, recognized):
    # A reproducible review aid, not a claim of human-verified recognition.
    def words(text):
        return re.findall(r"[a-z0-9]+(?:'[a-z]+)?", text.lower())
    reference, hypothesis = words(authored), words(recognized)
    row = list(range(len(hypothesis) + 1))
    for i, word in enumerate(reference, 1):
        following = [i]
        for j, candidate in enumerate(hypothesis, 1):
            following.append(min(row[j] + 1, following[-1] + 1, row[j - 1] + (word != candidate)))
        row = following
    return {"normalization": "Lowercase alphanumeric words; punctuation ignored; spoken numbers are not rewritten", "referenceWordCount": len(reference), "recognizedWordCount": len(hypothesis), "wordEdits": row[-1], "wordErrorRate": round(row[-1] / max(1, len(reference)), 4)}


def publish(problem, transcript_path, source_audio, comfy_record=None):
    item = metadata_for(problem)
    source_audio, transcript_path = Path(source_audio), Path(transcript_path)
    # Check actual bytes against a fresh extraction of the released MP4, rather
    # than trusting a supplied filename or an old audio sidecar.
    expected_audio = extract_audio(problem)
    if sha(source_audio) != sha(expected_audio):
        raise ValueError("Transcription source is not the current released video audio")
    record = json.loads(transcript_path.read_text())
    validate_record(record, item["durationSeconds"])
    provenance = {"workflow": "standalone-local", "sourceAudioHash": sha(source_audio)}
    if comfy_record:
        job = json.loads(Path(comfy_record).read_text())
        upload = job.get("provenance", {}).get("source_audio", {})
        if job.get("status") != "completed" or upload.get("sha256") != sha(source_audio):
            raise ValueError("Comfy job must have completed against this exact uploaded audio")
        graph = job.get("workflow", {})
        upload_name = "/".join(p for p in (upload.get("subfolder", ""), upload.get("name", "")) if p)
        loaders = {node_id for node_id, node in graph.items() if node.get("class_type") == "LoadAudio" and node.get("inputs", {}).get("audio") == upload_name}
        recognizers = {node_id for node_id, node in graph.items() if node.get("class_type") == "BrainbuilderTranscribeAudio" and any(node.get("inputs", {}).get("audio") == [loader, 0] for loader in loaders)}
        savers = {node_id for node_id, node in graph.items() if node.get("class_type") == "BrainbuilderSaveTranscript" and any(node.get("inputs", {}).get("transcript_json") == [recognizer, 0] for recognizer in recognizers)}
        if not savers:
            raise ValueError("Comfy job must connect this uploaded audio through recognition to transcript export")
        if not any(download.get("node") in savers and download.get("sha256") == sha(transcript_path) for download in job.get("downloads", [])):
            raise ValueError("Transcript does not match a downloaded output of this Comfy job")
        provenance.update(workflow="comfyui-local", promptId=job["prompt_id"], workflowHash=job["workflow_sha256"], comfyuiVersion=job.get("provenance", {}).get("server", {}).get("comfyui_version"))
    elif record.get("sourceAudioHash") != sha(source_audio):
        raise ValueError("Transcript was recognized from different audio bytes")
    record.update(sourceMediaHash=item["mediaHash"], reviewed=False, provenance=provenance)
    report = comparison_report(" ".join(chapter["narration"] for chapter in item["chapters"]), " ".join(segment["text"] for segment in record["segments"]))
    record["scriptComparison"] = report
    outputs = engine_module().transcript_formats(record)
    out = MEDIA / problem
    filenames = {".json": "audio-transcript.json", ".txt": "audio-transcript.txt", ".vtt": "audio-captions.vtt", ".srt": "audio-captions.srt"}
    for suffix, filename in filenames.items():
        (out / filename).write_text(outputs[suffix], encoding="utf-8")
    base = f"/videos/{problem}/"
    item["audioTranscript"] = {"src": base + filenames[".txt"], "json": base + filenames[".json"], "captions": base + filenames[".vtt"], "srt": base + filenames[".srt"], "engine": record["engine"], "model": record["model"]["name"], "language": record.get("language", "en"), "durationSeconds": record["durationSeconds"], "sourceMediaHash": item["mediaHash"], "reviewed": False, "segments": record["segments"]}
    item["production"]["transcription"] = {**provenance, "engine": record["engine"], "model": record["model"], "elapsedSeconds": record.get("elapsedSeconds"), "scriptComparison": report}
    (out / "metadata.json").write_text(json.dumps(item, indent=2, allow_nan=False) + "\n")
    builder = builder_module()
    builder.write_watch_page(out, item)
    builder.manifest()
    print(f"Published {problem}: {len(record['segments'])} audio-derived segments; script word error rate {report['wordErrorRate']:.1%}", flush=True)
    return record


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    for name in ("extract", "transcribe"):
        sub = commands.add_parser(name)
        sub.add_argument("--problem", action="append", help="Rendered exercise ID; repeat, or omit for all rendered videos")
        if name == "transcribe":
            sub.add_argument("--engine", choices=["mlx-whisper", "faster-whisper"], default="mlx-whisper")
            sub.add_argument("--model-path", required=True, type=Path)
            sub.add_argument("--language", default="en")
            sub.add_argument("--glossary", default="", help="Short terminology hints; never the full narration")
            sub.add_argument("--device", choices=["cpu", "cuda"], default="cpu")
            sub.add_argument("--compute-type", default="int8")
            sub.add_argument("--publish", action="store_true")
    sub = commands.add_parser("publish")
    sub.add_argument("--problem", required=True)
    sub.add_argument("--transcript", required=True, type=Path)
    sub.add_argument("--source-audio", required=True, type=Path)
    sub.add_argument("--comfy-record", type=Path)
    args = parser.parse_args()
    if args.command == "transcribe":
        backend = "mlx_whisper" if args.engine == "mlx-whisper" else "faster_whisper"
        local_python = ROOT / "video-studio/work/stt-venv/bin/python"
        if importlib.util.find_spec(backend) is None and local_python.is_file() and Path(sys.prefix) != local_python.parent.parent:
            raise SystemExit(subprocess.call([str(local_python), str(Path(__file__).resolve()), *sys.argv[1:]]))
    if args.command == "publish":
        publish(args.problem, args.transcript, args.source_audio, args.comfy_record)
        return
    problems = args.problem or [p.parent.name for p in sorted(MEDIA.glob("*/metadata.json"))]
    for problem in problems:
        audio = extract_audio(problem)
        if args.command == "transcribe":
            record = engine_module().transcribe_audio(audio, engine=args.engine, model_path=args.model_path, language=args.language, glossary=args.glossary, device=args.device, compute_type=args.compute_type)
            output = WORK / problem / "recognized.json"
            output.write_text(json.dumps(record, indent=2, allow_nan=False) + "\n")
            print(f"Recognized {problem}: {len(record['segments'])} segments in {record['elapsedSeconds']:.2f}s", flush=True)
            if args.publish:
                publish(problem, output, audio)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        raise SystemExit(f"transcribe-coding-videos: {exc}")
