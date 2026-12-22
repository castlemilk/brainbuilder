"""ComfyUI nodes for local speech recognition and transcript downloads."""
import json
from pathlib import Path
import tempfile
import wave

import folder_paths
import torch

from .transcription import (
    COMPUTE_TYPES, DEVICES, ENGINES, MAX_AUDIO_SECONDS, TranscriptionError,
    save_transcript_files, transcribe_audio,
)


class BrainbuilderTranscribeAudio:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "audio": ("AUDIO",),
                "engine": (list(ENGINES), {"default": "mlx-whisper"}),
                "model_path": ("STRING", {"default": "", "tooltip": "Existing local model directory. This node never downloads model weights."}),
                "language": ("STRING", {"default": "en"}),
                "device": (list(DEVICES), {"default": "cpu", "tooltip": "faster-whisper device. MLX uses Apple's Metal backend."}),
                "compute_type": (list(COMPUTE_TYPES), {"default": "int8"}),
            },
            "optional": {
                "glossary": ("STRING", {"default": "", "multiline": True, "tooltip": "Short terminology list only, at most 512 characters. Do not enter the authored narration."}),
            },
        }

    RETURN_TYPES = ("TRANSCRIPT_JSON", "STRING")
    RETURN_NAMES = ("transcript_json", "recognized_text")
    FUNCTION = "transcribe"
    CATEGORY = "Brainbuilder/audio"
    DESCRIPTION = "Recognize local audio with MLX Whisper on Apple Silicon or faster-whisper int8 on CPU/CUDA."

    def transcribe(self, audio, engine, model_path, language="en", device="cpu", compute_type="int8", glossary=""):
        if not isinstance(audio, dict) or not isinstance(audio.get("waveform"), torch.Tensor):
            raise TranscriptionError("Audio must contain a native ComfyUI waveform tensor.")
        waveform = audio["waveform"]
        sample_rate = audio.get("sample_rate")
        if isinstance(sample_rate, bool) or not isinstance(sample_rate, int) or not 8000 <= sample_rate <= 192000:
            raise TranscriptionError("Audio sample rate must be between 8 and 192 kHz.")
        if waveform.ndim != 3 or waveform.shape[0] != 1 or not 1 <= waveform.shape[1] <= 8:
            raise TranscriptionError("Audio waveform must have shape [1, channels, samples], with one batch and at most eight channels.")
        duration = waveform.shape[-1] / sample_rate
        if not 0 < duration <= MAX_AUDIO_SECONDS:
            raise TranscriptionError(f"Audio duration must be between 0 and {MAX_AUDIO_SECONDS} seconds.")
        waveform = waveform.detach().to(device="cpu", dtype=torch.float32)
        if not bool(torch.isfinite(waveform).all()):
            raise TranscriptionError("Audio waveform contains non-finite samples.")
        mono = waveform.mean(dim=1)[0].clamp(-1, 1)
        pcm = (mono * 32767).round().to(dtype=torch.int16).numpy().astype("<i2", copy=False).tobytes()
        with tempfile.TemporaryDirectory(prefix="brainbuilder-comfy-audio-") as temporary:
            audio_path = Path(temporary) / "input.wav"
            with wave.open(str(audio_path), "wb") as handle:
                handle.setnchannels(1)
                handle.setsampwidth(2)
                handle.setframerate(sample_rate)
                handle.writeframes(pcm)
            transcript = transcribe_audio(audio_path, engine=engine, model_path=model_path, language=language, glossary=glossary, device=device, compute_type=compute_type)
        return json.dumps(transcript, ensure_ascii=False, allow_nan=False), transcript["text"]


class BrainbuilderSaveTranscript:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {
            "transcript_json": ("TRANSCRIPT_JSON",),
            "filename_prefix": ("STRING", {"default": "brainbuilder/transcript"}),
        }}

    RETURN_TYPES = ()
    FUNCTION = "save"
    OUTPUT_NODE = True
    CATEGORY = "Brainbuilder/audio"
    DESCRIPTION = "Save recognized JSON, plain text, WebVTT, and SubRip captions in ComfyUI's output directory."

    def save(self, transcript_json, filename_prefix="brainbuilder/transcript"):
        if not isinstance(transcript_json, str) or len(transcript_json) > 8 * 1024 * 1024:
            raise TranscriptionError("Transcript JSON must be a bounded UTF-8 JSON string.")
        try:
            transcript = json.loads(transcript_json)
        except (TypeError, ValueError) as exc:
            raise TranscriptionError("Transcript JSON is invalid.") from exc
        files = save_transcript_files(transcript, folder_paths.get_output_directory(), filename_prefix)
        return {"ui": {"transcripts": files}}
