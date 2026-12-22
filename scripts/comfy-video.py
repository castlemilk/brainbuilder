#!/usr/bin/env python3
"""Local ComfyUI API workflow adapter. No third-party Python dependencies."""
from __future__ import annotations

import argparse
import copy
import hashlib
import ipaddress
import json
import math
import mimetypes
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys
import tempfile
import time
from typing import Any
from urllib import error, parse, request
import uuid


class ComfyError(RuntimeError):
    pass


FIELDS = {
    "positive", "negative", "narration", "seed", "width", "height", "frames",
    "fps", "output_prefix", "source_image", "model", "vae", "text_encoder", "steps", "cfg",
    "source_audio", "engine", "model_path", "language", "glossary", "device", "compute_type",
}
PLACEHOLDER = re.compile(r"\{\{([a-z_]+)\}\}")
MEDIA_EXTENSIONS = {".mp4", ".webm", ".mov", ".mkv", ".gif", ".png", ".jpg", ".jpeg", ".webp", ".wav", ".flac", ".mp3", ".ogg", ".m4a", ".aiff"}
TRANSCRIPT_EXTENSIONS = {".json", ".txt", ".vtt", ".srt"}
MAX_TRANSCRIPT_BYTES = 4 * 1024 * 1024
MAX_AUDIO_BYTES = 128 * 1024 * 1024


def load_json(path: str | Path) -> Any:
    try:
        return json.loads(Path(path).read_text(), parse_constant=lambda value: (_ for _ in ()).throw(ValueError(value)))
    except (OSError, ValueError) as exc:
        raise ComfyError(f"Cannot read JSON from {path}: {exc}") from exc


def atomic_json(path: Path, value: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    descriptor, temporary = tempfile.mkstemp(prefix=f".{path.name}.", dir=path.parent)
    try:
        with os.fdopen(descriptor, "w") as stream:
            json.dump(value, stream, indent=2, allow_nan=False)
            stream.write("\n")
        os.replace(temporary, path)
    finally:
        Path(temporary).unlink(missing_ok=True)


def digest(value: Any) -> str:
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(",", ":"), allow_nan=False).encode()).hexdigest()


def safe_relative(value: str, *, filename: bool = False) -> str:
    if not isinstance(value, str) or "\\" in value or "\x00" in value:
        raise ComfyError("Output filenames and subfolders must be safe relative paths")
    path = PurePosixPath(value)
    if path.is_absolute() or ".." in path.parts or (filename and (len(path.parts) != 1 or not value)):
        raise ComfyError(f"Unsafe output path: {value!r}")
    if any(ord(character) < 32 for character in value):
        raise ComfyError("Control characters in output path")
    return value


def validate_values(values: dict[str, Any]) -> None:
    if not isinstance(values, dict) or set(values) - FIELDS:
        raise ComfyError(f"Values must be an object using supported fields: {', '.join(sorted(FIELDS))}")
    for key, value in values.items():
        if key in {"seed", "width", "height", "frames", "steps"}:
            if isinstance(value, bool) or not isinstance(value, int) or value < (0 if key == "seed" else 1):
                raise ComfyError(f"{key} must be a positive integer (seed may be zero)")
        elif key in {"fps", "cfg"}:
            if isinstance(value, bool) or not isinstance(value, (float, int)) or not math.isfinite(value) or value <= 0:
                raise ComfyError(f"{key} must be a finite positive number")
        elif not isinstance(value, str):
            raise ComfyError(f"{key} must be a string")
    if "output_prefix" in values:
        safe_relative(values["output_prefix"])
        if not values["output_prefix"]:
            raise ComfyError("output_prefix must not be empty")


def source_frame(path: Path) -> tuple[bytes, str, str]:
    if not path.is_file() or path.suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp"} or path.stat().st_size > 50 * 1024 * 1024:
        raise ComfyError("Source frame must be a PNG/JPEG/WebP up to 50 MiB")
    data = path.read_bytes()
    if not (data.startswith(b"\x89PNG\r\n\x1a\n") or data.startswith(b"\xff\xd8\xff") or (data.startswith(b"RIFF") and data[8:12] == b"WEBP")):
        raise ComfyError("Source frame has no PNG/JPEG/WebP file signature")
    checksum = hashlib.sha256(data).hexdigest()
    return data, f"brainbuilder_{checksum[:24]}{path.suffix.lower()}", checksum


def source_audio(path: Path) -> tuple[bytes, str, str]:
    """Accept recognized audio containers, then ask FFprobe to verify the stream."""
    extension = path.suffix.lower()
    if not path.is_file() or extension not in {".wav", ".mp3", ".flac", ".m4a", ".ogg", ".aiff", ".aif"} or not 0 < path.stat().st_size <= MAX_AUDIO_BYTES:
        raise ComfyError("Source audio must be WAV/MP3/FLAC/M4A/Ogg/AIFF up to 128 MiB")
    with path.open("rb") as stream:
        data = stream.read(MAX_AUDIO_BYTES + 1)
    if len(data) > MAX_AUDIO_BYTES:
        raise ComfyError("Source audio exceeds 128 MiB")
    signatures = {
        ".wav": data[:4] == b"RIFF" and data[8:12] == b"WAVE",
        ".flac": data.startswith(b"fLaC"),
        ".ogg": data.startswith(b"OggS"),
        ".aiff": data[:4] == b"FORM" and data[8:12] in {b"AIFF", b"AIFC"},
        ".aif": data[:4] == b"FORM" and data[8:12] in {b"AIFF", b"AIFC"},
        ".m4a": data[4:8] == b"ftyp",
        ".mp3": data.startswith(b"ID3") or (len(data) >= 2 and data[0] == 255 and data[1] & 224 == 224),
    }
    if not signatures[extension]:
        raise ComfyError("Source audio has no matching audio file signature")
    probe = shutil.which("ffprobe")
    if not probe:
        raise ComfyError("Source audio validation requires FFprobe; install FFmpeg first")
    try:
        checked = subprocess.run([probe, "-v", "error", "-show_entries", "stream=codec_type,sample_rate,channels:format=duration", "-of", "json", "-i", str(path.resolve())], capture_output=True, text=True, timeout=20)
        description = json.loads(checked.stdout)
        duration = float(description.get("format", {}).get("duration", "nan"))
        streams = description.get("streams", [])
    except (OSError, subprocess.TimeoutExpired, ValueError, TypeError, AttributeError) as exc:
        raise ComfyError("Source audio could not be validated by FFprobe") from exc
    if checked.returncode or not isinstance(streams, list) or not any(isinstance(stream, dict) and stream.get("codec_type") == "audio" and str(stream.get("sample_rate", "")).isdigit() and int(stream["sample_rate"]) > 0 for stream in streams) or not math.isfinite(duration) or not 0 < duration <= 3600:
        raise ComfyError("Source audio must contain a valid audio stream lasting at most 3600 seconds")
    checksum = hashlib.sha256(data).hexdigest()
    return data, f"brainbuilder_audio_{checksum[:24]}{extension}", checksum


def validate_transcript(data: bytes, extension: str) -> None:
    """Only save bounded inert UTF-8 transcript formats from transcript output nodes."""
    try:
        text = data.decode("utf-8-sig")
    except UnicodeDecodeError as exc:
        raise ComfyError("Transcript output must be UTF-8 text") from exc
    if not text.strip() or any(ord(character) < 32 and character not in "\t\r\n" for character in text):
        raise ComfyError("Transcript output is empty or contains binary control characters")
    if extension == ".json":
        try:
            value = json.loads(text, parse_constant=lambda value: (_ for _ in ()).throw(ValueError(value)))
        except ValueError as exc:
            raise ComfyError("Transcript JSON is invalid") from exc
        if not isinstance(value, dict) or not isinstance(value.get("text"), str) or not isinstance(value.get("segments"), list):
            raise ComfyError("Transcript JSON requires a text string and segments list")
    elif extension == ".vtt":
        if not text.startswith("WEBVTT\n") and not text.startswith("WEBVTT\r\n"):
            raise ComfyError("Transcript VTT must start with WEBVTT")
        if not re.search(r"\d{2,}:\d{2}:\d{2}\.\d{3} --> \d{2,}:\d{2}:\d{2}\.\d{3}", text):
            raise ComfyError("Transcript VTT needs timed cues")
    elif extension == ".srt" and not re.search(r"(?:^|\n)\d+\r?\n\d{2,}:\d{2}:\d{2},\d{3} --> \d{2,}:\d{2}:\d{2},\d{3}", text):
        raise ComfyError("Transcript SRT needs numbered timed cues")


def render_workflow(workflow: Any, values: dict[str, Any], bindings: Any = None) -> dict[str, Any]:
    validate_values(values)
    if not isinstance(workflow, dict) or not workflow or "nodes" in workflow:
        raise ComfyError("Use ComfyUI's Export (API) format: node-id → class_type/inputs, not the canvas JSON")
    result = copy.deepcopy(workflow)
    for node_id, node in result.items():
        if not isinstance(node_id, str) or not node_id or not isinstance(node, dict) or not isinstance(node.get("class_type"), str) or not isinstance(node.get("inputs"), dict):
            raise ComfyError(f"Invalid API node: {node_id}")
    if bindings is not None:
        if not isinstance(bindings, dict) or bindings.get("version") != 1 or not isinstance(bindings.get("fields"), dict):
            raise ComfyError("Bindings require version: 1 and a fields object")
        for field, targets in bindings["fields"].items():
            if field not in FIELDS or field not in values:
                raise ComfyError(f"Missing or unsupported binding value: {field}")
            if not isinstance(targets, list) or not targets:
                raise ComfyError(f"Binding {field} needs at least one target")
            for target in targets:
                if not isinstance(target, dict) or set(target) != {"node", "input"}:
                    raise ComfyError("Each binding target needs exactly node and input")
                node = result.get(str(target["node"]))
                if not isinstance(node, dict) or target["input"] not in node.get("inputs", {}):
                    raise ComfyError(f"Binding target does not exist: {target}")
                node["inputs"][target["input"]] = values[field]

    def replace(value: Any) -> Any:
        if isinstance(value, str):
            match = PLACEHOLDER.fullmatch(value)
            if match:
                field = match.group(1)
                if field not in values:
                    raise ComfyError(f"Missing placeholder value: {field}")
                return copy.deepcopy(values[field])
            def text(match: re.Match) -> str:
                field = match.group(1)
                if field not in values or not isinstance(values[field], str):
                    raise ComfyError(f"Embedded placeholder {field} needs a string value")
                return values[field]
            return PLACEHOLDER.sub(text, value)
        if isinstance(value, list):
            return [replace(item) for item in value]
        if isinstance(value, dict):
            return {key: replace(item) for key, item in value.items()}
        return value

    for node_id, node in result.items():
        if not isinstance(node_id, str) or not node_id or not isinstance(node, dict) or not isinstance(node.get("class_type"), str) or not isinstance(node.get("inputs"), dict):
            raise ComfyError(f"Invalid API node: {node_id}")
        node["inputs"] = replace(node["inputs"])
    validate_workflow(result)
    return result


def is_link(value: Any) -> bool:
    return isinstance(value, list) and len(value) == 2 and isinstance(value[0], str) and isinstance(value[1], int) and not isinstance(value[1], bool)


def validate_workflow(workflow: dict[str, Any], info: dict[str, Any] | None = None, *, pending_uploads: dict[str, str] | None = None) -> list[str]:
    missing = sorted({node["class_type"] for node in workflow.values()} - set(info or {})) if info is not None else []
    if missing:
        raise ComfyError(f"Local server is missing required node classes: {', '.join(missing)}")
    dependencies = {node_id: set() for node_id in workflow}
    outputs = []
    for node_id, node in workflow.items():
        for name, value in node["inputs"].items():
            if is_link(value):
                if value[0] not in workflow or value[1] < 0:
                    raise ComfyError(f"Invalid connection {node_id}.{name}: {value}")
                dependencies[node_id].add(value[0])
                if info is not None:
                    upstream = info[workflow[value[0]]["class_type"]].get("output", [])
                    if value[1] >= len(upstream):
                        raise ComfyError(f"Output slot does not exist: {value}")
        if info is None:
            continue
        description = info[node["class_type"]]
        if description.get("api_node") or description.get("is_api_node"):
            raise ComfyError(f"Cloud API node {node['class_type']} is disabled for local production")
        if description.get("output_node"):
            outputs.append(node_id)
        required = description.get("input", {}).get("required", {})
        for name, schema in required.items():
            if name not in node["inputs"]:
                raise ComfyError(f"Required input missing: {node_id}.{name}")
            value = node["inputs"][name]
            if is_link(value) or not isinstance(schema, list) or not schema:
                continue
            kind = schema[0]
            options = schema[1] if len(schema) > 1 and isinstance(schema[1], dict) else {}
            # Only an explicitly validated upload may bypass a stale input chooser.
            upload_field = {("LoadImage", "image"): "source_image", ("LoadAudio", "audio"): "source_audio"}.get((node["class_type"], name))
            pending_upload = upload_field and pending_uploads and pending_uploads.get(upload_field) == value
            if isinstance(kind, list) and value not in kind and not pending_upload:
                raise ComfyError(f"Unavailable model/option for {node_id}.{name}: {value!r}; installed choices: {kind}")
            if kind == "INT" and (isinstance(value, bool) or not isinstance(value, int)):
                raise ComfyError(f"{node_id}.{name} requires an integer")
            if kind == "FLOAT" and (isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value)):
                raise ComfyError(f"{node_id}.{name} requires a finite number")
            if isinstance(value, (int, float)) and not isinstance(value, bool):
                if ("min" in options and value < options["min"]) or ("max" in options and value > options["max"]):
                    raise ComfyError(f"{node_id}.{name} is outside the server's supported range")
    visited, visiting = set(), set()
    def visit(node_id: str) -> None:
        if node_id in visiting:
            raise ComfyError(f"Workflow has a cycle at node {node_id}")
        if node_id not in visited:
            visiting.add(node_id)
            for dependency in dependencies[node_id]:
                visit(dependency)
            visiting.remove(node_id)
            visited.add(node_id)
    for node_id in workflow:
        visit(node_id)
    if info is not None and not outputs:
        raise ComfyError("Workflow has no output node; export one with SaveVideo, SaveWEBM, SaveAudio, SaveImage or BrainbuilderSaveTranscript")
    # The included Wan22 hybrid template needs 32-pixel and 4n+1 alignment.
    for node in workflow.values():
        if node["class_type"] == "Wan22ImageToVideoLatent":
            inputs = node["inputs"]
            if any(not isinstance(inputs.get(key), int) or inputs[key] % 32 for key in ("width", "height")) or not isinstance(inputs.get("length"), int) or (inputs["length"] - 1) % 4:
                raise ComfyError("Wan22 dimensions must be multiples of 32, and frame count must be 4n+1")
    return outputs


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise ComfyError("ComfyUI redirected the request; use the local server URL directly")


class Client:
    def __init__(self, base_url: str = "http://127.0.0.1:8188", timeout: float = 10, max_download_bytes: int = 512 * 1024 * 1024):
        url = parse.urlsplit(base_url)
        if url.scheme not in {"http", "https"} or url.username or url.password or url.query or url.fragment or not url.hostname:
            raise ComfyError("Base URL must be a plain HTTP(S) local server URL without credentials, query or fragment")
        host = url.hostname.lower()
        if host != "localhost":
            try:
                address = ipaddress.ip_address(host)
            except ValueError as exc:
                raise ComfyError("Use localhost or a loopback/private LAN IP address; public/cloud servers are disabled") from exc
            private_ranges = [ipaddress.ip_network(item) for item in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "fc00::/7")]
            if not address.is_loopback and not any(address in network for network in private_ranges if network.version == address.version):
                raise ComfyError("Public/cloud servers are disabled; use localhost or a private LAN IP")
        if not 0 < timeout <= 60 or max_download_bytes <= 0:
            raise ComfyError("Request timeout must be 0–60 seconds and download limit must be positive")
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.max_download_bytes = max_download_bytes
        # Local requests must not use environment-configured corporate/cloud proxies.
        self.opener = request.build_opener(request.ProxyHandler({}), NoRedirect())

    def raw(self, path: str, *, data: bytes | None = None, content_type: str | None = None, timeout: float | None = None):
        headers = {"Accept": "application/json"}
        if content_type:
            headers["Content-Type"] = content_type
        req = request.Request(self.base_url + path, data=data, headers=headers)
        try:
            return self.opener.open(req, timeout=min(self.timeout, timeout) if timeout is not None else self.timeout)
        except error.HTTPError as exc:
            # HTTPError owns a response stream even when no response was returned.
            # Close it explicitly after reading the bounded error detail.
            with exc:
                detail = exc.read(65536).decode("utf-8", "replace")
            raise ComfyError(f"ComfyUI HTTP {exc.code} at {path}: {detail}") from exc
        except (error.URLError, OSError, TimeoutError) as exc:
            raise ComfyError(f"Cannot reach local ComfyUI at {self.base_url}: {exc}") from exc

    def json(self, path: str, value: Any = None, *, timeout: float | None = None) -> Any:
        data = None if value is None else json.dumps(value, allow_nan=False).encode()
        with self.raw(path, data=data, content_type="application/json" if data else None, timeout=timeout) as response:
            raw = response.read(16 * 1024 * 1024 + 1)
        if len(raw) > 16 * 1024 * 1024:
            raise ComfyError("ComfyUI JSON response exceeds 16 MiB")
        try:
            return json.loads(raw)
        except ValueError as exc:
            raise ComfyError(f"ComfyUI returned invalid JSON at {path}") from exc

    def doctor(self, workflow: dict[str, Any] | None = None, *, pending_uploads: dict[str, str] | None = None) -> dict[str, Any]:
        stats = self.json("/system_stats")
        info = self.json("/object_info")
        if not isinstance(stats, dict) or not isinstance(info, dict):
            raise ComfyError("ComfyUI health/node responses must be objects")
        outputs = validate_workflow(workflow, info, pending_uploads=pending_uploads) if workflow is not None else []
        # system_stats contains process argv on some releases; do not return or persist it.
        system = stats.get("system", {})
        devices = stats.get("devices", [])
        return {
            "base_url": self.base_url, "ready": True,
            "comfyui_version": system.get("comfyui_version"), "python_version": system.get("python_version"),
            "devices": [{key: item.get(key) for key in ("name", "type", "vram_total", "vram_free")} for item in devices if isinstance(item, dict)],
            "node_count": len(info), "required_nodes": sorted({node["class_type"] for node in (workflow or {}).values()}),
            "output_nodes": outputs,
        }

    def upload_image(self, path: Path) -> dict[str, str]:
        data, name, checksum = source_frame(path)
        return self._upload_input(data, name, checksum)

    def upload_audio(self, path: Path) -> dict[str, str]:
        data, name, checksum = source_audio(path)
        return self._upload_input(data, name, checksum)

    def _upload_input(self, data: bytes, name: str, checksum: str) -> dict[str, str]:
        # ComfyUI's /upload/image route stores arbitrary input bytes. LoadAudio
        # resolves the uploaded reference; no separate /upload/audio route exists.
        boundary = "brainbuilder_" + uuid.uuid4().hex
        pieces = []
        for key, value in {"type": "input", "subfolder": "brainbuilder", "overwrite": "false"}.items():
            pieces.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{key}"\r\n\r\n{value}\r\n'.encode())
        pieces.append(f'--{boundary}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: {mimetypes.guess_type(name)[0] or "application/octet-stream"}\r\n\r\n'.encode() + data + b"\r\n")
        pieces.append(f"--{boundary}--\r\n".encode())
        with self.raw("/upload/image", data=b"".join(pieces), content_type=f"multipart/form-data; boundary={boundary}") as response:
            reference = json.loads(response.read(65536))
        if not isinstance(reference, dict) or reference.get("type") != "input":
            raise ComfyError("ComfyUI did not return an input-file reference")
        safe_relative(reference.get("name"), filename=True)
        safe_relative(reference.get("subfolder", ""))
        if Path(reference["name"]).suffix.lower() != Path(name).suffix.lower():
            raise ComfyError("ComfyUI changed the uploaded file extension")
        return {"name": reference["name"], "subfolder": reference.get("subfolder", ""), "type": "input", "sha256": checksum}

    def submit(self, workflow: dict[str, Any], record_path: Path, provenance: dict[str, Any]) -> dict[str, Any]:
        if record_path.exists():
            raise ComfyError(f"Job record already exists: {record_path}. Resume it; do not duplicate the submission")
        record = {"version": 1, "status": "submitting", "base_url": self.base_url, "client_id": str(uuid.uuid4()), "submitted_at": time.time(), "workflow_sha256": digest(workflow), "workflow": workflow, "provenance": provenance}
        # Write intent before POST: even an ambiguous network response leaves a reviewable record.
        record_path.parent.mkdir(parents=True, exist_ok=True)
        try:
            descriptor = os.open(record_path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        except FileExistsError as exc:
            raise ComfyError(f"Job record already exists: {record_path}. Resume it; do not duplicate the submission") from exc
        with os.fdopen(descriptor, "w") as stream:
            json.dump(record, stream, indent=2, allow_nan=False)
            stream.write("\n")
        try:
            accepted = self.json("/prompt", {"prompt": workflow, "client_id": record["client_id"], "extra_data": {"brainbuilder": {"workflow_sha256": record["workflow_sha256"]}}})
            if not isinstance(accepted, dict) or not isinstance(accepted.get("prompt_id"), str) or not accepted["prompt_id"] or accepted.get("error"):
                raise ComfyError(f"Prompt not accepted: {accepted}")
            prompt_id = accepted["prompt_id"]
            if not re.fullmatch(r"[A-Za-z0-9_-]{1,128}", prompt_id):
                raise ComfyError("Server returned an unsafe prompt ID")
            record.update(prompt_id=prompt_id, status="queued", queue_number=accepted.get("number"), node_errors=accepted.get("node_errors", {}))
        except Exception as exc:
            record.update(status="submission_unknown", error=str(exc))
            atomic_json(record_path, record)
            raise
        atomic_json(record_path, record)
        return record

    def wait(self, record_path: Path, *, deadline_seconds: float = 1200, poll_seconds: float = 2) -> dict[str, Any]:
        if not 0 < deadline_seconds <= 21600 or not 0 < poll_seconds <= 60:
            raise ComfyError("Job deadline must be 0–21600 seconds and poll interval 0–60 seconds")
        record = load_json(record_path)
        prompt_id = record.get("prompt_id")
        if not isinstance(prompt_id, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,128}", prompt_id):
            raise ComfyError("Record lacks a valid prompt_id; inspect an ambiguous submission in ComfyUI before retrying")
        if record.get("base_url") != self.base_url:
            raise ComfyError("Record belongs to a different ComfyUI server; use its recorded base URL")
        if record.get("status") == "completed":
            return record
        deadline = time.monotonic() + deadline_seconds
        while True:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                record.update(status="poll_timeout", updated_at=time.time())
                atomic_json(record_path, record)
                raise ComfyError(f"Polling deadline reached for {prompt_id}; job was left running. Resume with this record")
            try:
                history = self.json("/history/" + parse.quote(prompt_id, safe=""), timeout=remaining)
            except ComfyError as exc:
                record.update(status="poll_error", error=str(exc), updated_at=time.time())
                atomic_json(record_path, record)
                raise
            if not isinstance(history, dict):
                raise ComfyError("ComfyUI history must be an object")
            entry = history.get(prompt_id)
            if entry is not None:
                if not isinstance(entry, dict) or not isinstance(entry.get("status"), dict):
                    raise ComfyError("History entry lacks an execution status")
                status = entry["status"]
                messages = status.get("messages", [])
                failure = status.get("status_str") in {"error", "failed", "cancelled", "canceled", "interrupted"} or any(isinstance(message, list) and message and message[0] in {"execution_error", "execution_interrupted"} for message in messages)
                if failure:
                    record.update(status="failed", history=entry, updated_at=time.time())
                    atomic_json(record_path, record)
                    raise ComfyError(f"ComfyUI execution failed for {prompt_id}: {messages}")
                if status.get("completed") is True and status.get("status_str") == "success":
                    record.update(status="completed", history=entry, updated_at=time.time())
                    atomic_json(record_path, record)
                    return record
            time.sleep(min(poll_seconds, max(0, deadline - time.monotonic())))

    def download(self, record_path: Path, destination: Path) -> list[dict[str, Any]]:
        record = load_json(record_path)
        if record.get("base_url") != self.base_url or record.get("status") != "completed":
            raise ComfyError("Download requires a completed job record from this server")
        outputs = record.get("history", {}).get("outputs", {})
        if not isinstance(outputs, dict):
            raise ComfyError("Completed workflow output metadata must be an object")
        references = []
        def collect(value: Any, node_id: str, *, transcript: bool = False) -> None:
            if isinstance(value, dict):
                if "filename" in value:
                    references.append((node_id, value, transcript))
                else:
                    for key, child in value.items():
                        collect(child, node_id, transcript=transcript or key == "transcripts")
            elif isinstance(value, list):
                for child in value:
                    collect(child, node_id, transcript=transcript)
        for node_id, output in outputs.items():
            collect(output, node_id)
        if not references:
            raise ComfyError("Completed workflow produced no downloadable media or transcript references")
        destination.mkdir(parents=True, exist_ok=True)
        root = destination.resolve()
        downloaded, seen = [], set()
        previous_downloads = record.get("downloads", [])
        for node_id, reference, transcript in references:
            name = safe_relative(reference["filename"], filename=True)
            folder = safe_relative(reference.get("subfolder", ""))
            kind = reference.get("type", "output")
            extension = Path(name).suffix.lower()
            text_output = transcript and extension in TRANSCRIPT_EXTENSIONS
            if kind not in {"input", "output", "temp"} or (not text_output and extension not in MEDIA_EXTENSIONS) or (text_output and kind != "output"):
                raise ComfyError(f"Unsupported media reference: {reference}")
            key = (name, folder, kind)
            if key in seen:
                continue
            seen.add(key)
            # Flatten server subfolders, keep provenance and collision-proof prefixes.
            prefix = hashlib.sha256((node_id + json.dumps(key)).encode()).hexdigest()[:12]
            target = root / f"{prefix}_{name}"
            if target.resolve().parent != root or target.is_symlink():
                raise ComfyError("Output target escapes destination")
            if target.exists():
                previous = next((item for item in previous_downloads if item.get("path") == str(target)), None)
                if previous and hashlib.sha256(target.read_bytes()).hexdigest() == previous.get("sha256"):
                    downloaded.append(previous)
                    continue
                raise ComfyError(f"Output exists without matching provenance: {target}")
            descriptor, temporary = tempfile.mkstemp(prefix=".comfy-download.", dir=root)
            size, checksum = 0, hashlib.sha256()
            limit = min(self.max_download_bytes, MAX_TRANSCRIPT_BYTES) if text_output else self.max_download_bytes
            try:
                query = parse.urlencode({"filename": name, "subfolder": folder, "type": kind})
                with os.fdopen(descriptor, "wb") as stream, self.raw("/view?" + query) as response:
                    while chunk := response.read(1024 * 1024):
                        size += len(chunk)
                        if size > limit:
                            raise ComfyError("Output exceeds the configured download limit")
                        checksum.update(chunk)
                        stream.write(chunk)
                if size == 0:
                    raise ComfyError("ComfyUI returned an empty output file")
                if text_output:
                    validate_transcript(Path(temporary).read_bytes(), extension)
                os.replace(temporary, target)
            finally:
                Path(temporary).unlink(missing_ok=True)
            downloaded.append({"node": node_id, "reference": reference, "path": str(target), "bytes": size, "sha256": checksum.hexdigest()})
            record["downloads"] = downloaded
            atomic_json(record_path, record)
        record["downloads"] = downloaded
        atomic_json(record_path, record)
        return downloaded


def values_from_args(args) -> dict[str, Any]:
    values = load_json(args.values) if args.values else {}
    if not isinstance(values, dict):
        raise ComfyError("Values JSON must be an object")
    for assignment in args.set or []:
        key, separator, value = assignment.partition("=")
        if not separator:
            raise ComfyError("--set requires field=value; numbers are parsed as JSON")
        try:
            values[key] = json.loads(value)
        except ValueError:
            values[key] = value
    if getattr(args, "source_image", None):
        source = Path(args.source_image)
        _, name, _ = source_frame(source)
        values["source_image"] = f"brainbuilder/{name}"
    if getattr(args, "source_audio", None):
        _, name, _ = source_audio(Path(args.source_audio))
        values["source_audio"] = f"brainbuilder/{name}"
    return values


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://127.0.0.1:8188")
    parser.add_argument("--request-timeout", type=float, default=10)
    commands = parser.add_subparsers(dest="command", required=True)
    for command in ("doctor", "export", "submit"):
        sub = commands.add_parser(command)
        sub.add_argument("--workflow", required=command != "doctor")
        sub.add_argument("--values")
        sub.add_argument("--bindings")
        sub.add_argument("--set", action="append", default=[])
        sub.add_argument("--source-image")
        sub.add_argument("--source-audio")
        if command == "export":
            sub.add_argument("--out", required=True)
        if command == "submit":
            sub.add_argument("--record", required=True)
            sub.add_argument("--wait", action="store_true")
            sub.add_argument("--deadline", type=float, default=1200)
            sub.add_argument("--poll-interval", type=float, default=2)
            sub.add_argument("--download-dir")
    resume = commands.add_parser("resume")
    resume.add_argument("--record", required=True)
    resume.add_argument("--deadline", type=float, default=1200)
    resume.add_argument("--poll-interval", type=float, default=2)
    resume.add_argument("--download-dir")
    args = parser.parse_args()
    try:
        client = Client(args.base_url, timeout=args.request_timeout)
        if args.command == "resume":
            record = client.wait(Path(args.record), deadline_seconds=args.deadline, poll_seconds=args.poll_interval)
            downloads = client.download(Path(args.record), Path(args.download_dir)) if args.download_dir else []
            print(json.dumps({"prompt_id": record["prompt_id"], "status": record["status"], "downloads": downloads}, indent=2))
            return 0
        values = values_from_args(args)
        if not args.workflow and (values or args.bindings):
            raise ComfyError("Values, bindings and source files require --workflow")
        original = load_json(args.workflow) if args.workflow else None
        bindings = load_json(args.bindings) if args.bindings else None
        workflow = render_workflow(original, values, bindings) if original else None
        if args.source_image and not any(value == values["source_image"] for node in (workflow or {}).values() for value in node["inputs"].values()):
            raise ComfyError("Workflow does not bind source_image; use the I2V template or an explicit source-image binding")
        if args.source_audio and not any(node["class_type"] == "LoadAudio" and node["inputs"].get("audio") == values["source_audio"] for node in (workflow or {}).values()):
            raise ComfyError("Workflow does not bind source_audio to LoadAudio.audio")
        pending_uploads = {field: values[field] for field in ("source_image", "source_audio") if getattr(args, field, None)}
        if args.command == "doctor":
            print(json.dumps(client.doctor(workflow, pending_uploads=pending_uploads), indent=2))
        elif args.command == "export":
            atomic_json(Path(args.out), workflow)
            print(json.dumps({"dry_run": True, "workflow": str(Path(args.out).resolve()), "workflow_sha256": digest(workflow), "required_nodes": sorted({node["class_type"] for node in workflow.values()}), "source_frame_would_upload": bool(args.source_image), "source_audio_would_upload": bool(args.source_audio)}, indent=2))
        else:
            if args.download_dir and not args.wait:
                raise ComfyError("--download-dir requires --wait; otherwise use resume")
            if Path(args.record).exists():
                raise ComfyError("Record already exists; resume it instead of submitting again")
            checked = client.doctor(workflow, pending_uploads=pending_uploads)
            uploaded, uploaded_audio = None, None
            if args.source_image:
                uploaded = client.upload_image(Path(args.source_image))
                values["source_image"] = "/".join(part for part in (uploaded["subfolder"], uploaded["name"]) if part)
                workflow = render_workflow(original, values, bindings)
            if args.source_audio:
                uploaded_audio = client.upload_audio(Path(args.source_audio))
                values["source_audio"] = "/".join(part for part in (uploaded_audio["subfolder"], uploaded_audio["name"]) if part)
                workflow = render_workflow(original, values, bindings)
            provenance = {"workflow_file": str(Path(args.workflow).resolve()), "template_sha256": digest(original), "values": values, "bindings": bindings, "server": checked, "source_image": uploaded, "source_audio": uploaded_audio}
            record = client.submit(workflow, Path(args.record), provenance)
            print(json.dumps({"prompt_id": record["prompt_id"], "status": record["status"], "record": str(Path(args.record).resolve())}, indent=2), flush=True)
            if args.wait:
                record = client.wait(Path(args.record), deadline_seconds=args.deadline, poll_seconds=args.poll_interval)
                downloads = client.download(Path(args.record), Path(args.download_dir)) if args.download_dir else []
                print(json.dumps({"prompt_id": record["prompt_id"], "status": record["status"], "downloads": downloads}, indent=2))
        return 0
    except (ComfyError, OSError, ValueError) as exc:
        print(f"comfy-video: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
