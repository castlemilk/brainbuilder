"""STT contract tests with real media decoding and fake model inference.

These tests deliberately do not claim to benchmark or verify Whisper weights.
Actual model/Comfy graph verification is recorded separately by the release CLI.
"""
from array import array
import copy
import importlib.util
import json
import math
from pathlib import Path
import subprocess
import sys
import tempfile
import types
import unittest
from unittest.mock import patch
import wave


ROOT = Path(__file__).resolve().parents[2]
PACKAGE = ROOT / "video-studio/comfy/custom_nodes/brainbuilder_stt"
SPEC = importlib.util.spec_from_file_location("brainbuilder_transcription_test", PACKAGE / "transcription.py")
stt = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(stt)


def recording(path, *, silent=False, seconds=1.0, sample_rate=22050, channels=2):
    data = array("h")
    for index in range(round(seconds * sample_rate)):
        sample = 0 if silent else round(math.sin(index * math.tau * 440 / sample_rate) * 4000)
        data.extend([sample] * channels)
    if sys.byteorder != "little":
        data.byteswap()
    with wave.open(str(path), "wb") as handle:
        handle.setnchannels(channels)
        handle.setsampwidth(2)
        handle.setframerate(sample_rate)
        handle.writeframes(data.tobytes())


def model_directory(directory, engine="mlx-whisper"):
    directory.mkdir()
    (directory / "config.json").write_text("{}")
    names = ("weights.safetensors",) if engine == "mlx-whisper" else ("model.bin", "tokenizer.json")
    for name in names:
        (directory / name).write_bytes(b"fake-model-contract-only")
    (directory / "model-provenance.json").write_text(json.dumps({"name": "test/base.en", "revision": "a" * 40}))
    return directory


def record():
    return {
        "schemaVersion": 1,
        "engine": "mlx-whisper",
        "model": {"name": "test/base.en", "revision": "a" * 40},
        "language": "en",
        "durationSeconds": 4.0,
        "sourceAudioHash": "b" * 64,
        "elapsedSeconds": 0.01,
        "segments": [
            {"id": 1, "startSeconds": 0.125, "endSeconds": 1.999, "text": "Look up <the complement> & retain duplicates."},
            {"id": 2, "startSeconds": 2.125, "endSeconds": 4.0, "text": "Then store the current index."},
        ],
        "text": "Look up <the complement> & retain duplicates. Then store the current index.",
    }


class LocalInferenceContracts(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.directory = Path(self.temporary.name)
        self.audio = self.directory / "speech.wav"
        recording(self.audio)
        self.model = model_directory(self.directory / "mlx-model")
        stt._FAST_MODEL, stt._FAST_MODEL_KEY = None, None

    def tearDown(self):
        self.temporary.cleanup()
        stt._FAST_MODEL, stt._FAST_MODEL_KEY = None, None

    def test_core_imports_without_comfy_torch_or_backend(self):
        code = "import importlib.util,sys; s=importlib.util.spec_from_file_location('stt',sys.argv[1]); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); assert not any(x in sys.modules for x in ('torch','folder_paths','mlx_whisper','faster_whisper'))"
        result = subprocess.run([sys.executable, "-S", "-c", code, str(PACKAGE / "transcription.py")], capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_decodes_real_stereo_recording_and_retains_original_hash(self):
        normalized = self.directory / "normalized.wav"
        pcm, duration = stt._normalize_audio(self.audio, normalized)
        self.assertEqual(len(pcm), 16000)
        self.assertEqual(duration, 1)
        with wave.open(str(normalized), "rb") as handle:
            self.assertEqual((handle.getnchannels(), handle.getsampwidth(), handle.getframerate()), (1, 2, 16000))
        module = types.SimpleNamespace(transcribe=lambda *_args, **_kwargs: {"language": "en", "segments": [{"start": -1, "end": 4, "text": "  Actual   recognition. "}]})
        with patch.object(stt.importlib, "import_module", return_value=module):
            result = stt.transcribe_audio(self.audio, engine="mlx-whisper", model_path=self.model)
        self.assertEqual(result["sourceAudioHash"], stt.file_hash(self.audio))
        self.assertEqual(result["model"], {"name": "test/base.en", "revision": "a" * 40})
        self.assertEqual(result["segments"], [{"id": 1, "startSeconds": 0, "endSeconds": 1, "text": "Actual recognition."}])

    def test_local_model_missing_rejects_before_backend_import(self):
        with patch.object(stt.importlib, "import_module") as imported:
            with self.assertRaisesRegex(stt.TranscriptionError, "existing local model"):
                stt.transcribe_audio(self.audio, engine="mlx-whisper", model_path="mlx-community/whisper-base.en")
        imported.assert_not_called()

    def test_faster_whisper_missing_tokenizer_rejects_remote_fallback(self):
        model = model_directory(self.directory / "faster-model", "faster-whisper")
        (model / "tokenizer.json").unlink()
        with patch.object(stt.importlib, "import_module") as imported:
            with self.assertRaisesRegex(stt.TranscriptionError, "tokenizer.json"):
                stt.transcribe_audio(self.audio, engine="faster-whisper", model_path=model)
        imported.assert_not_called()

    def test_silent_audio_does_not_load_or_invoke_a_model(self):
        recording(self.audio, silent=True)
        with patch.object(stt.importlib, "import_module") as imported:
            result = stt.transcribe_audio(self.audio, engine="mlx-whisper", model_path=self.model, glossary="Dijkstra, JavaScript")
        imported.assert_not_called()
        self.assertEqual(result["segments"], [])
        self.assertEqual(result["text"], "")

    def test_glossary_is_bounded_and_not_a_script(self):
        for glossary in ("x" * 513, "word " * 65):
            with self.subTest(glossary=glossary[:10]), self.assertRaisesRegex(stt.TranscriptionError, "Terminology hints"):
                stt.transcribe_audio(self.audio, engine="mlx-whisper", model_path=self.model, glossary=glossary)

    def test_non_audio_empty_and_over_duration_files_rejected(self):
        invalid = self.directory / "input.m3u"
        invalid.write_text("http://remote.example/audio.wav")
        with self.assertRaisesRegex(stt.TranscriptionError, "supported local"):
            stt.transcribe_audio(invalid, engine="mlx-whisper", model_path=self.model)
        self.audio.write_bytes(b"")
        with self.assertRaisesRegex(stt.TranscriptionError, "non-empty"):
            stt.transcribe_audio(self.audio, engine="mlx-whisper", model_path=self.model)
        recording(self.audio, seconds=1)
        with patch.object(stt, "MAX_AUDIO_SECONDS", 0.5), self.assertRaisesRegex(stt.TranscriptionError, "duration"):
            stt.transcribe_audio(self.audio, engine="mlx-whisper", model_path=self.model)

    def test_backend_receives_only_local_path_and_terminology_options(self):
        calls = []
        module = types.SimpleNamespace(transcribe=lambda *args, **kwargs: calls.append((args, kwargs)) or {"language": "en", "segments": []})
        with patch.object(stt.importlib, "import_module", return_value=module):
            stt.transcribe_audio(self.audio, engine="mlx-whisper", model_path=self.model, glossary="Dijkstra, heap")
        args, options = calls[0]
        self.assertEqual(options["path_or_hf_repo"], str(self.model.resolve()))
        self.assertEqual(options["initial_prompt"], "Dijkstra, heap")
        self.assertFalse(options["condition_on_previous_text"])
        self.assertTrue(options["word_timestamps"])
        self.assertEqual(options["temperature"], 0.0)
        self.assertEqual(options["hallucination_silence_threshold"], 1)
        self.assertNotEqual(args[0], str(self.audio))

    def test_faster_whisper_cache_and_lazy_generator_are_consumed(self):
        model = model_directory(self.directory / "faster-model", "faster-whisper")
        loaded = []
        decoded = []
        class WhisperModel:
            def __init__(self, *args, **kwargs):
                loaded.append((args, kwargs))
            def transcribe(self, *args, **kwargs):
                def segments():
                    decoded.append(kwargs)
                    yield types.SimpleNamespace(start=0, end=1, text="Recognition.", no_speech_prob=0, avg_logprob=0)
                return segments(), types.SimpleNamespace(language="en")
        with patch.object(stt.importlib, "import_module", return_value=types.SimpleNamespace(WhisperModel=WhisperModel)):
            first = stt.transcribe_audio(self.audio, engine="faster-whisper", model_path=model)
            second = stt.transcribe_audio(self.audio, engine="faster-whisper", model_path=model)
            stt.transcribe_audio(self.audio, engine="faster-whisper", model_path=model, device="cuda", compute_type="int8_float16")
        self.assertEqual(first["text"], "Recognition.")
        self.assertEqual(second["text"], "Recognition.")
        self.assertEqual(len(loaded), 2)
        self.assertEqual(len(decoded), 3)
        self.assertTrue(loaded[0][1]["local_files_only"])
        self.assertEqual(loaded[0][1]["compute_type"], "int8")
        self.assertTrue(decoded[0]["vad_filter"])


class TranscriptContracts(unittest.TestCase):
    def test_measured_words_split_long_segments_without_changing_recognition(self):
        tokens = [" Dijkstra,", " JavaScript,", " and", " Python", " use", " an", " adjacency", " list."] * 6
        words = [{"word": token, "start": index * 0.4, "end": index * 0.4 + 0.3} for index, token in enumerate(tokens)]
        recognized = "".join(tokens).strip()
        cues = stt.normalize_segments([{"start": 0, "end": 20, "text": recognized, "words": words}], 20)
        self.assertGreater(len(cues), 1)
        self.assertEqual(" ".join(cue["text"] for cue in cues), recognized)
        previous_end = 0
        measured_starts = {word["start"] for word in words}
        measured_ends = {round(word["end"], 3) for word in words}
        for cue in cues:
            self.assertLessEqual(len(cue["text"]), 84)
            self.assertLessEqual(len(cue["text"].split()), 18)
            self.assertLessEqual(cue["endSeconds"] - cue["startSeconds"], 6)
            self.assertGreaterEqual(cue["startSeconds"], previous_end)
            self.assertIn(cue["startSeconds"], {round(value, 3) for value in measured_starts})
            self.assertIn(cue["endSeconds"], measured_ends)
            previous_end = cue["endSeconds"]

    def test_duration_limit_and_attached_punctuation_keep_actual_words(self):
        words = [
            {"word": " Dijkstra", "start": 0, "end": 2},
            {"word": "'s", "start": 2, "end": 2.1},
            {"word": " algorithm", "start": 3, "end": 6},
            {"word": " uses", "start": 6.1, "end": 7},
            {"word": " a", "start": 7, "end": 8},
            {"word": " heap.", "start": 8, "end": 9},
        ]
        cues = stt.normalize_segments([{"start": 0, "end": 10, "text": "Dijkstra's algorithm uses a heap.", "words": words}], 10)
        self.assertEqual([cue["text"] for cue in cues], ["Dijkstra's algorithm", "uses a heap."])
        self.assertEqual([(cue["startSeconds"], cue["endSeconds"]) for cue in cues], [(0, 6), (6.1, 9)])

    def test_unusable_word_alignment_falls_back_to_valid_original_segment(self):
        valid_words = [{"word": " Original", "start": 0, "end": 1}, {"word": " recognition.", "start": 1, "end": 2}]
        broken_alignments = [
            None, [],
            [{"word": "Changed", "start": 0, "end": 2}],
            [{"word": " Original", "start": math.nan, "end": 1}, valid_words[1]],
            [valid_words[0], {"word": " recognition.", "start": "invalid", "end": 2}],
            [valid_words[0], {"word": " recognition.", "start": 1, "end": 0.5}],
            [valid_words[0], {"word": " recognition.", "start": 0, "end": 0}],
        ]
        for words in broken_alignments:
            with self.subTest(words=words):
                cues = stt.normalize_segments([{"start": 0, "end": 2, "text": "Original recognition.", "words": words}], 2)
                self.assertEqual(cues, [{"id": 1, "startSeconds": 0, "endSeconds": 2, "text": "Original recognition."}])

    def test_clamps_overlaps_and_drops_empty_or_outside_audio(self):
        segments = stt.normalize_segments([
            {"start": -2, "end": 2, "text": " One. "},
            {"start": 1, "end": 9, "text": "Two."},
            {"start": 3, "end": 4, "text": "Outside."},
        ], 3)
        self.assertEqual(segments, [
            {"id": 1, "startSeconds": 0, "endSeconds": 2, "text": "One."},
            {"id": 2, "startSeconds": 2, "endSeconds": 3, "text": "Two."},
        ])

    def test_silent_or_low_confidence_segments_are_dropped(self):
        pcm = array("h", [0] * 16000 + [1000] * 16000)
        raw = [
            {"start": 0, "end": 1, "text": "Silence hallucination."},
            {"start": 1, "end": 1.5, "text": "Uncertain silence.", "no_speech_prob": 0.9, "avg_logprob": -2},
            {"start": 1.5, "end": 2, "text": "Clear speech.", "no_speech_prob": 0.2, "avg_logprob": -0.2},
        ]
        self.assertEqual(stt.normalize_segments(raw, 2, pcm), [{"id": 1, "startSeconds": 1.5, "endSeconds": 2, "text": "Clear speech."}])

    def test_non_finite_recognition_rejected(self):
        for value in (math.nan, math.inf, -math.inf):
            with self.subTest(value=value), self.assertRaisesRegex(stt.TranscriptionError, "non-finite"):
                stt.normalize_segments([{"start": value, "end": 1, "text": "Invalid."}], 2)

    def test_formats_preserve_recognition_provenance_and_escape_caption_markup(self):
        transcript = record()
        transcript["provenance"] = {"sourceMediaHash": "c" * 64, "reviewed": False}
        formats = stt.transcript_formats(transcript)
        self.assertEqual(set(formats), {".json", ".txt", ".vtt", ".srt"})
        self.assertEqual(json.loads(formats[".json"]), transcript)
        self.assertEqual(formats[".txt"].strip(), transcript["text"])
        self.assertIn("00:00:00.125 --> 00:00:01.999", formats[".vtt"])
        self.assertIn("&lt;the complement&gt; &amp;", formats[".vtt"])
        self.assertIn("00:00:00,125 --> 00:00:01,999", formats[".srt"])
        self.assertIn("<the complement> &", formats[".srt"])

    def test_invalid_publication_records_are_rejected(self):
        for mutation in (
            lambda obj: obj.update(sourceAudioHash="wrong"),
            lambda obj: obj.update(elapsedSeconds=math.nan),
            lambda obj: obj.update(text="Authored narration replacing recognition."),
            lambda obj: obj["segments"][0].update(id=0),
            lambda obj: obj["segments"][1].update(startSeconds=0),
            lambda obj: obj["segments"][1].update(endSeconds=5),
        ):
            transcript = record()
            mutation(transcript)
            with self.assertRaises(stt.TranscriptionError):
                stt.validate_transcript(transcript)

    def test_save_uses_safe_paths_unique_export_sets_and_no_overwrites(self):
        with tempfile.TemporaryDirectory() as temporary:
            output = Path(temporary)
            first = stt.save_transcript_files(record(), output, "brainbuilder/transcripts/pair-indices")
            second = stt.save_transcript_files(record(), output, "brainbuilder/transcripts/pair-indices")
            self.assertEqual(len(first), 4)
            self.assertTrue(all(obj["type"] == "output" for obj in first))
            self.assertNotEqual(first, second)
            for entry in first + second:
                self.assertTrue((output / entry["subfolder"] / entry["filename"]).is_file())
            for prefix in ("../escape", "/absolute", "foo/../../bad", "foo//bad", "foo:bad"):
                with self.subTest(prefix=prefix), self.assertRaises(stt.TranscriptionError):
                    stt.save_transcript_files(record(), output, prefix)

    def test_symlink_output_directory_escape_rejected(self):
        with tempfile.TemporaryDirectory() as temporary, tempfile.TemporaryDirectory() as outside:
            output = Path(temporary)
            (output / "link").symlink_to(outside, target_is_directory=True)
            with self.assertRaisesRegex(stt.TranscriptionError, "escapes"):
                stt.save_transcript_files(record(), output, "link/transcript")


class NativeAudioNodeContracts(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        try:
            import torch
        except ImportError:
            raise unittest.SkipTest("Native AUDIO tests require the optional installed PyTorch package")
        cls.torch = torch
        package_name = "brainbuilder_stt_test_package"
        package = types.ModuleType(package_name)
        package.__path__ = [str(PACKAGE)]
        sys.modules[package_name] = package
        sys.modules[package_name + ".transcription"] = stt
        cls.fake_folders = types.SimpleNamespace(get_output_directory=lambda: tempfile.gettempdir())
        spec = importlib.util.spec_from_file_location(package_name + ".nodes", PACKAGE / "nodes.py")
        cls.nodes = importlib.util.module_from_spec(spec)
        with patch.dict(sys.modules, {"folder_paths": cls.fake_folders}):
            spec.loader.exec_module(cls.nodes)

    def test_native_waveform_is_converted_to_local_pcm_and_removed(self):
        original = self.torch.full((1, 2, 22050), 0.1)
        paths = []
        def recognize(audio_path, **kwargs):
            paths.append(audio_path)
            with wave.open(str(audio_path), "rb") as handle:
                self.assertEqual((handle.getnchannels(), handle.getsampwidth(), handle.getframerate()), (1, 2, 22050))
                self.assertGreater(max(array("h", handle.readframes(handle.getnframes()))), 0)
            self.assertEqual(kwargs["glossary"], "Dijkstra, heap")
            return record()
        with patch.object(self.nodes, "transcribe_audio", side_effect=recognize):
            json_text, plain = self.nodes.BrainbuilderTranscribeAudio().transcribe({"waveform": original, "sample_rate": 22050}, "mlx-whisper", "unused-fake-model", glossary="Dijkstra, heap")
        self.assertEqual(json.loads(json_text), record())
        self.assertEqual(plain, record()["text"])
        self.assertFalse(paths[0].exists())

    def test_invalid_batch_nonfinite_waveform_and_rate_rejected(self):
        invalid = [
            {"waveform": self.torch.zeros((2, 1, 16)), "sample_rate": 16000},
            {"waveform": self.torch.full((1, 1, 16), math.nan), "sample_rate": 16000},
            {"waveform": self.torch.zeros((1, 1, 16)), "sample_rate": 0},
        ]
        for audio in invalid:
            with self.assertRaises(stt.TranscriptionError):
                self.nodes.BrainbuilderTranscribeAudio().transcribe(audio, "mlx-whisper", "unused")

    def test_output_node_exposes_four_view_download_references(self):
        with tempfile.TemporaryDirectory() as temporary, patch.object(self.fake_folders, "get_output_directory", return_value=temporary):
            result = self.nodes.BrainbuilderSaveTranscript().save(json.dumps(record()), "brainbuilder/test")
            self.assertEqual(len(result["ui"]["transcripts"]), 4)
            self.assertTrue(all(entry["type"] == "output" for entry in result["ui"]["transcripts"]))


if __name__ == "__main__":
    unittest.main()
