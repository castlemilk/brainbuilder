"""Local-only Whisper inference and portable caption exports.

This module imports only the Python standard library until inference is requested.
It can be used by the publication CLI without importing ComfyUI or PyTorch.
"""
from __future__ import annotations

from array import array
from collections.abc import Iterable, Mapping
import hashlib
import html
import importlib
import json
import math
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import uuid
import wave


MAX_AUDIO_SECONDS = 1800
MAX_SOURCE_BYTES = 512 * 1024 * 1024
SAMPLE_RATE = 16000
ENGINES = ("mlx-whisper", "faster-whisper")
DEVICES = ("cpu", "cuda")
COMPUTE_TYPES = ("int8", "int8_float16", "float16", "float32")
AUDIO_EXTENSIONS = {".wav", ".flac", ".mp3", ".ogg", ".m4a", ".aac", ".aiff", ".aif", ".mp4", ".webm", ".mov", ".mkv"}
_INFERENCE_LOCK = threading.RLock()
_FAST_MODEL = None
_FAST_MODEL_KEY = None


class TranscriptionError(ValueError):
    """An input, model, dependency, or recognition result is unusable."""


def file_hash(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def _local_model(model_path: str | Path, engine: str) -> Path:
    try:
        path = Path(model_path).expanduser().resolve(strict=True)
    except (OSError, RuntimeError, ValueError) as exc:
        raise TranscriptionError("Provide an existing local model directory; model downloads are disabled.") from exc
    if not path.is_dir() or not (path / "config.json").is_file():
        raise TranscriptionError("Local model directory must contain config.json.")
    if engine == "mlx-whisper":
        if not any((path / name).is_file() for name in ("weights.npz", "weights.safetensors")):
            raise TranscriptionError("MLX model directory must contain weights.npz or weights.safetensors.")
    elif not all((path / name).is_file() for name in ("model.bin", "tokenizer.json")):
        # faster-whisper falls back to a remote tokenizer if tokenizer.json is absent.
        raise TranscriptionError("faster-whisper model directory must contain model.bin and tokenizer.json for offline inference.")
    return path


def model_metadata(path: Path) -> dict:
    name = path.name
    revision = None
    if path.parent.name == "snapshots" and re.fullmatch(r"[a-f0-9]{40}", path.name):
        revision = path.name
        cache_name = path.parent.parent.name
        if cache_name.startswith("models--"):
            name = cache_name.removeprefix("models--").replace("--", "/")
    provenance_path = path / "model-provenance.json"
    if provenance_path.is_file():
        if provenance_path.stat().st_size > 64 * 1024:
            raise TranscriptionError("Model provenance is too large.")
        try:
            provenance = json.loads(provenance_path.read_text(encoding="utf-8"))
        except (OSError, UnicodeError, json.JSONDecodeError) as exc:
            raise TranscriptionError("Model provenance must be a UTF-8 JSON object.") from exc
        if not isinstance(provenance, dict):
            raise TranscriptionError("Model provenance must be a JSON object.")
        if isinstance(provenance.get("name"), str) and provenance["name"].strip():
            name = provenance["name"].strip()
        if isinstance(provenance.get("revision"), str) and provenance["revision"].strip():
            revision = provenance["revision"].strip()
    result = {"name": name}
    if revision:
        result["revision"] = revision
    return result


def _run_media(command: list[str]) -> subprocess.CompletedProcess:
    try:
        completed = subprocess.run(command, capture_output=True, check=False, timeout=90)
    except (OSError, subprocess.TimeoutExpired) as exc:
        raise TranscriptionError("Audio inspection or decoding failed; install FFmpeg and FFprobe.") from exc
    if completed.returncode:
        detail = completed.stderr.decode("utf-8", errors="replace")[-1200:].strip()
        raise TranscriptionError("Audio inspection or decoding failed: " + detail)
    return completed


def _normalize_audio(source: Path, destination: Path) -> tuple[array, float]:
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        raise TranscriptionError("FFmpeg and FFprobe are required to decode local audio.")
    inspected = _run_media([
        "ffprobe", "-v", "error", "-protocol_whitelist", "file,pipe", "-select_streams", "a:0",
        "-show_entries", "stream=duration:format=duration", "-of", "json", str(source),
    ])
    try:
        metadata = json.loads(inspected.stdout)
        streams = metadata.get("streams", [])
        if not streams:
            raise TranscriptionError("Input file has no audio stream.")
        duration = None
        for advertised in (streams[0].get("duration"), metadata.get("format", {}).get("duration")):
            if advertised in (None, "N/A"):
                continue
            duration = float(advertised)
            break
    except (ValueError, TypeError, KeyError, json.JSONDecodeError) as exc:
        raise TranscriptionError("Cannot determine the local audio duration.") from exc
    if duration is not None and (not math.isfinite(duration) or duration <= 0 or duration > MAX_AUDIO_SECONDS):
        raise TranscriptionError(f"Audio duration must be between 0 and {MAX_AUDIO_SECONDS} seconds.")
    # The extra second detects files whose advertised duration understates their audio.
    _run_media([
        "ffmpeg", "-nostdin", "-v", "error", "-protocol_whitelist", "file,pipe", "-i", str(source),
        "-map", "0:a:0", "-vn", "-t", str(MAX_AUDIO_SECONDS + 1), "-ac", "1", "-ar", str(SAMPLE_RATE),
        "-c:a", "pcm_s16le", "-y", str(destination),
    ])
    try:
        with wave.open(str(destination), "rb") as handle:
            if handle.getnchannels() != 1 or handle.getsampwidth() != 2 or handle.getframerate() != SAMPLE_RATE:
                raise TranscriptionError("Normalized audio must be 16 kHz mono PCM16.")
            duration = handle.getnframes() / SAMPLE_RATE
            if duration <= 0 or duration > MAX_AUDIO_SECONDS:
                raise TranscriptionError(f"Audio duration must be between 0 and {MAX_AUDIO_SECONDS} seconds.")
            pcm = array("h", handle.readframes(handle.getnframes()))
            if sys.byteorder != "little":
                pcm.byteswap()
    except (OSError, EOFError, wave.Error) as exc:
        raise TranscriptionError("Cannot read decoded PCM audio.") from exc
    return pcm, duration


def _has_signal(pcm: array, start: float, end: float) -> bool:
    left = max(0, int(start * SAMPLE_RATE))
    right = min(len(pcm), int(math.ceil(end * SAMPLE_RATE)))
    if right <= left:
        return False
    # Subsample only for silence rejection; exact/near-zero PCM is not speech.
    values = pcm[left:right:8]
    return bool(values) and max(abs(value) for value in values) > 8


def _value(segment, key, default=None):
    return segment.get(key, default) if isinstance(segment, Mapping) else getattr(segment, key, default)


def _word_cues(raw, start: float, end: float, text: str) -> list[tuple[float, float, str]] | None:
    """Split at aligned whole-word boundaries, or retain the original segment.

    Word tokens must reconstruct the recognized segment exactly. Malformed or
    incomplete alignments never cause recognized words to disappear from exports.
    """
    words = _value(raw, "words")
    if not isinstance(words, (list, tuple)) or not words or len(words) > 10000:
        return None
    aligned = []
    previous_start = -math.inf
    previous_end = -math.inf
    for word in words:
        word_text = _value(word, "word")
        try:
            word_start = float(_value(word, "start"))
            word_end = float(_value(word, "end"))
        except (ValueError, TypeError):
            return None
        if not isinstance(word_text, str) or not word_text.strip():
            return None
        if not math.isfinite(word_start) or not math.isfinite(word_end) or word_end < word_start:
            return None
        if word_start < previous_start or word_end < previous_end:
            return None
        previous_start, previous_end = word_start, word_end
        aligned.append((word_start, word_end, word_text))
    if " ".join("".join(word[2] for word in aligned).split()) != text:
        return None
    groups = []
    group = []
    for word in aligned:
        candidate = " ".join("".join(item[2] for item in [*group, word]).split())
        # Preserve punctuation/suffix tokens attached to the previous word. A
        # boundary is usable only where the recognized string has whitespace.
        has_word_boundary = bool(group) and (word[2][0].isspace() or group[-1][2][-1].isspace())
        exceeds_limit = bool(group) and (len(candidate) > 84 or len(candidate.split()) > 18 or word[1] - group[0][0] > 6)
        if has_word_boundary and exceeds_limit:
            groups.append(group)
            group = []
        group.append(word)
    groups.append(group)
    cues = []
    last_end = start
    for group in groups:
        cue_start = round(max(start, last_end, group[0][0]), 3)
        cue_end = round(min(end, group[-1][1]), 3)
        cue_end = min(end, cue_end)
        cue_text = " ".join("".join(word[2] for word in group).split())
        if not cue_start < cue_end or not cue_text:
            return None
        cues.append((cue_start, cue_end, cue_text))
        last_end = cue_end
    if " ".join(cue[2] for cue in cues) != text:
        return None
    return cues


def normalize_segments(raw_segments: Iterable, duration: float, pcm: array | None = None) -> list[dict]:
    """Normalize backend times without rewriting the recognized words."""
    if not math.isfinite(duration) or duration <= 0 or duration > MAX_AUDIO_SECONDS:
        raise TranscriptionError("Invalid transcript duration.")
    normalized = []
    previous_end = 0.0
    for raw_index, raw in enumerate(raw_segments):
        if raw_index >= 20000:
            raise TranscriptionError("Recognition produced too many segments.")
        try:
            start = float(_value(raw, "start"))
            end = float(_value(raw, "end"))
        except (ValueError, TypeError) as exc:
            raise TranscriptionError("Recognition returned invalid timestamps.") from exc
        if not math.isfinite(start) or not math.isfinite(end):
            raise TranscriptionError("Recognition returned non-finite timestamps.")
        text = _value(raw, "text", "")
        if not isinstance(text, str):
            raise TranscriptionError("Recognition returned invalid text.")
        text = " ".join(text.split())
        if not text:
            continue
        start = max(previous_end, min(duration, max(0.0, start)))
        end = min(duration, max(0.0, end))
        start, end = round(start, 3), round(end, 3)
        # Millisecond rounding must not move the final boundary outside the audio.
        end = min(end, math.floor(duration * 1000) / 1000)
        if end <= start:
            continue
        no_speech = _value(raw, "no_speech_prob", 0.0)
        logprob = _value(raw, "avg_logprob", 0.0)
        if isinstance(no_speech, (int, float)) and isinstance(logprob, (int, float)):
            if no_speech >= 0.6 and logprob <= -1.0:
                continue
        if pcm is not None and not _has_signal(pcm, start, end):
            continue
        cues = _word_cues(raw, start, end, text) or [(start, end, text)]
        for cue_start, cue_end, cue_text in cues:
            if len(normalized) >= 20000:
                raise TranscriptionError("Recognition produced too many caption cues.")
            normalized.append({"id": len(normalized) + 1, "startSeconds": cue_start, "endSeconds": cue_end, "text": cue_text})
        previous_end = normalized[-1]["endSeconds"]
    return normalized


def _recognize(wav_path: Path, engine: str, model: Path, language: str, glossary: str, device: str, compute_type: str):
    global _FAST_MODEL, _FAST_MODEL_KEY
    # MLX's ModelHolder is a one-model cache; serializing calls prevents model swaps
    # between its load/decode steps. faster-whisper uses the same bounded policy.
    with _INFERENCE_LOCK:
        options = {
            "language": None if language == "auto" else language,
            "task": "transcribe",
            "temperature": 0.0,
            "condition_on_previous_text": False,
            "word_timestamps": True,
            "no_speech_threshold": 0.6,
            "compression_ratio_threshold": 2.4,
            "hallucination_silence_threshold": 1.0,
            "initial_prompt": glossary or None,
        }
        try:
            if engine == "mlx-whisper":
                module = importlib.import_module("mlx_whisper")
                result = module.transcribe(str(wav_path), path_or_hf_repo=str(model), verbose=None, logprob_threshold=-1.0, **options)
                if not isinstance(result, dict) or not isinstance(result.get("segments"), list):
                    raise TranscriptionError("MLX Whisper returned an invalid recognition result.")
                return result["segments"], result.get("language", language)
            module = importlib.import_module("faster_whisper")
            key = (str(model), device, compute_type)
            if _FAST_MODEL_KEY != key:
                _FAST_MODEL = None
                _FAST_MODEL_KEY = None
                loaded = module.WhisperModel(str(model), device=device, compute_type=compute_type, local_files_only=True, cpu_threads=4, num_workers=1)
                _FAST_MODEL, _FAST_MODEL_KEY = loaded, key
            segments, info = _FAST_MODEL.transcribe(str(wav_path), beam_size=1, best_of=1, vad_filter=True, log_prob_threshold=-1.0, **options)
            # The backend is lazy; consume its generator while the cache lock is held.
            return list(segments), getattr(info, "language", language)
        except ImportError as exc:
            package = "mlx-whisper" if engine == "mlx-whisper" else "faster-whisper"
            raise TranscriptionError(f"Install the {package} backend requirements in the ComfyUI Python environment.") from exc


def transcribe_audio(audio_path, *, engine, model_path, language="en", glossary="", device="cpu", compute_type="int8") -> dict:
    """Recognize a local recording with an already-installed local model.

    The glossary is a short terminology hint, never a narration/script input.
    MLX selects Apple's Metal device internally; device/compute_type apply to
    faster-whisper only. No backend is permitted to download a model/tokenizer.
    """
    started = time.perf_counter()
    if engine not in ENGINES or device not in DEVICES or compute_type not in COMPUTE_TYPES:
        raise TranscriptionError("Unsupported recognition engine, device, or compute type.")
    if not isinstance(language, str) or not re.fullmatch(r"auto|[a-z]{2,3}", language):
        raise TranscriptionError("Use a Whisper language code such as en, or auto.")
    if not isinstance(glossary, str) or len(glossary) > 512 or len(glossary.split()) > 64:
        raise TranscriptionError("Terminology hints must be at most 512 characters and 64 words; do not supply the authored script.")
    try:
        source = Path(audio_path).expanduser().resolve(strict=True)
    except (OSError, RuntimeError, ValueError) as exc:
        raise TranscriptionError("Provide an existing local audio file.") from exc
    if not source.is_file() or source.suffix.lower() not in AUDIO_EXTENSIONS:
        raise TranscriptionError("Input must be a supported local audio or video file.")
    if source.stat().st_size <= 0 or source.stat().st_size > MAX_SOURCE_BYTES:
        raise TranscriptionError("Input audio must be non-empty and at most 512 MiB.")
    model = _local_model(model_path, engine)
    provenance = model_metadata(model)
    source_hash = file_hash(source)
    with tempfile.TemporaryDirectory(prefix="brainbuilder-stt-") as temporary:
        normalized = Path(temporary) / "audio.wav"
        pcm, duration = _normalize_audio(source, normalized)
        if _has_signal(pcm, 0, duration):
            raw, detected_language = _recognize(normalized, engine, model, language, glossary.strip(), device, compute_type)
            segments = normalize_segments(raw, duration, pcm)
        else:
            detected_language, segments = language, []
    if not isinstance(detected_language, str) or not re.fullmatch(r"auto|[a-z]{2,3}", detected_language):
        raise TranscriptionError("Recognition returned an invalid language.")
    result = {
        "schemaVersion": 1,
        "engine": engine,
        "model": provenance,
        "language": detected_language,
        "durationSeconds": round(duration, 6),
        "sourceAudioHash": source_hash,
        "segments": segments,
        "text": " ".join(segment["text"] for segment in segments),
        "elapsedSeconds": round(time.perf_counter() - started, 3),
    }
    validate_transcript(result)
    return result


def validate_transcript(transcript: dict) -> dict:
    if not isinstance(transcript, dict) or transcript.get("schemaVersion") != 1:
        raise TranscriptionError("Transcript must use schemaVersion 1.")
    if transcript.get("engine") not in ENGINES or not isinstance(transcript.get("model"), dict) or not isinstance(transcript["model"].get("name"), str) or not transcript["model"]["name"].strip():
        raise TranscriptionError("Transcript is missing recognition provenance.")
    if "revision" in transcript["model"] and (not isinstance(transcript["model"]["revision"], str) or not transcript["model"]["revision"].strip()):
        raise TranscriptionError("Transcript model revision is invalid.")
    if not isinstance(transcript.get("sourceAudioHash"), str) or not re.fullmatch(r"[a-f0-9]{64}", transcript["sourceAudioHash"]):
        raise TranscriptionError("Transcript source audio hash is invalid.")
    if not isinstance(transcript.get("language"), str) or not re.fullmatch(r"auto|[a-z]{2,3}", transcript["language"]):
        raise TranscriptionError("Transcript language is invalid.")
    duration = transcript.get("durationSeconds")
    elapsed = transcript.get("elapsedSeconds")
    if isinstance(duration, bool) or not isinstance(duration, (float, int)) or not math.isfinite(duration) or not 0 < duration <= MAX_AUDIO_SECONDS:
        raise TranscriptionError("Transcript duration is invalid.")
    if isinstance(elapsed, bool) or not isinstance(elapsed, (float, int)) or not math.isfinite(elapsed) or elapsed < 0:
        raise TranscriptionError("Transcript elapsed time is invalid.")
    segments = transcript.get("segments")
    if not isinstance(segments, list) or len(segments) > 20000:
        raise TranscriptionError("Transcript segments are invalid.")
    previous_end = 0.0
    for index, segment in enumerate(segments, start=1):
        if not isinstance(segment, dict) or isinstance(segment.get("id"), bool) or segment.get("id") != index:
            raise TranscriptionError("Transcript segment IDs must be consecutive numbers starting at 1.")
        start, end = segment.get("startSeconds"), segment.get("endSeconds")
        if any(isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) for value in (start, end)):
            raise TranscriptionError("Transcript timestamps must be finite numbers.")
        if not previous_end <= start < end <= duration:
            raise TranscriptionError("Transcript timestamps must be ordered and inside the audio duration.")
        text = segment.get("text")
        if not isinstance(text, str) or not text.strip() or len(text) > 20000:
            raise TranscriptionError("Transcript segment text is invalid.")
        previous_end = end
    if not isinstance(transcript.get("text"), str) or transcript["text"] != " ".join(segment["text"] for segment in segments):
        raise TranscriptionError("Transcript text must exactly match recognized segments.")
    return transcript


def _timestamp(seconds: float, separator: str) -> str:
    milliseconds = round(seconds * 1000)
    hours, remainder = divmod(milliseconds, 3600000)
    minutes, remainder = divmod(remainder, 60000)
    secs, millis = divmod(remainder, 1000)
    return f"{hours:02}:{minutes:02}:{secs:02}{separator}{millis:03}"


def transcript_exports(transcript: dict) -> dict[str, str]:
    """Produce portable UTF-8 exports while keeping recognition unchanged."""
    validate_transcript(transcript)
    vtt = ["WEBVTT", "", "NOTE Recognized from audio; terminology and punctuation may contain errors.", ""]
    srt = []
    for segment in transcript["segments"]:
        text = " ".join(segment["text"].split())
        vtt.extend([
            str(segment["id"]),
            f"{_timestamp(segment['startSeconds'], '.')} --> {_timestamp(segment['endSeconds'], '.')}",
            html.escape(text, quote=False), "",
        ])
        srt.extend([
            str(segment["id"]),
            f"{_timestamp(segment['startSeconds'], ',')} --> {_timestamp(segment['endSeconds'], ',')}",
            text, "",
        ])
    return {
        "json": json.dumps(transcript, ensure_ascii=False, allow_nan=False, indent=2) + "\n",
        "txt": transcript["text"] + "\n",
        "vtt": "\n".join(vtt) + "\n",
        "srt": "\n".join(srt) + "\n",
    }


def transcript_formats(transcript: dict) -> dict[str, str]:
    """Publication-friendly extension mapping; additional provenance keys survive."""
    return {"." + extension: contents for extension, contents in transcript_exports(transcript).items()}


def save_transcript_files(transcript: dict, output_directory: str | Path, filename_prefix: str) -> list[dict]:
    """Write a unique export set under Comfy's output directory, never overwrite."""
    if not isinstance(filename_prefix, str) or len(filename_prefix) > 200:
        raise TranscriptionError("Transcript filename prefix is invalid.")
    parts = filename_prefix.replace("\\", "/").split("/")
    if not parts or any(not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,79}", part) or part in {".", ".."} for part in parts):
        raise TranscriptionError("Transcript prefix must use safe relative path components.")
    output = Path(output_directory).resolve(strict=True)
    directory = output.joinpath(*parts[:-1]).resolve()
    if not directory.is_relative_to(output):
        raise TranscriptionError("Transcript output directory escapes Comfy's output directory.")
    directory.mkdir(parents=True, exist_ok=True)
    directory = directory.resolve(strict=True)
    if not directory.is_relative_to(output):
        raise TranscriptionError("Transcript output directory escapes Comfy's output directory.")
    stem = parts[-1] + "_" + uuid.uuid4().hex[:12]
    exported = transcript_exports(transcript)
    created = []
    try:
        for extension, contents in exported.items():
            destination = directory / (stem + "." + extension)
            with destination.open("x", encoding="utf-8", newline="\n") as handle:
                handle.write(contents)
            created.append(destination)
    except BaseException:
        for path in created:
            path.unlink(missing_ok=True)
        raise
    subfolder = directory.relative_to(output).as_posix()
    return [{"filename": path.name, "subfolder": "" if subfolder == "." else subfolder, "type": "output"} for path in created]
