"""Protect real-audio provenance and transcript publication boundaries."""
import copy
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch, Mock

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("transcript_publisher", ROOT / "scripts/transcribe-coding-videos.py")
publisher = importlib.util.module_from_spec(spec)
spec.loader.exec_module(publisher)


class TranscriptPublicationTests(unittest.TestCase):
    def setUp(self):
        self.record = {"schemaVersion": 1, "engine": "mlx-whisper", "model": {"name": "local-base.en", "revision": "1" * 40}, "language": "en", "durationSeconds": 3.0, "sourceAudioHash": "0" * 64, "elapsedSeconds": .4, "segments": [{"id": 1, "startSeconds": .2, "endSeconds": 2.8, "text": "A hash map."}], "text": "A hash map."}

    def test_duration_and_nonfinite_times_cannot_publish(self):
        for field, value in (("durationSeconds", 12), ("durationSeconds", float("nan"))):
            with self.subTest(field=field, value=value):
                record = {**self.record, field: value}
                with self.assertRaisesRegex(ValueError, "duration"):
                    publisher.validate_record(record, 3)
        for value in (float("inf"), True):
            record = copy.deepcopy(self.record)
            record["segments"][0]["endSeconds"] = value
            with self.assertRaisesRegex(ValueError, "finite"):
                publisher.validate_record(record, 3)

    def test_empty_or_out_of_order_recognition_is_rejected(self):
        for segments in ([], [{"id": 2, "startSeconds": 0, "endSeconds": 1, "text": "Missing ID."}], [{"id": 1, "startSeconds": 0, "endSeconds": 4, "text": "Outside."}]):
            with self.subTest(segments=segments), self.assertRaises(ValueError):
                publisher.validate_record({**self.record, "segments": segments}, 3)

    def test_comparison_reports_errors_without_correcting_recognized_words(self):
        report = publisher.comparison_report("Use a Map, then return two indices.", "Use a map then return two indexes.")
        self.assertEqual(report["wordEdits"], 1)
        self.assertEqual(report["referenceWordCount"], 7)
        self.assertEqual(publisher.comparison_report("A Map.", "a map")["wordErrorRate"], 0)

    def test_watch_page_escapes_recognition_and_seeks_audio_timestamps(self):
        metadata = {"title": "Lesson", "problemId": "pair-indices", "chapters": [{"title": "Intro", "startSeconds": 0, "narration": "Authored reference."}], "audioTranscript": {"segments": [{"startSeconds": 1.25, "text": "<script>alert(1)</script>"}]}}
        with tempfile.TemporaryDirectory() as directory:
            publisher.builder_module().write_watch_page(Path(directory), metadata)
            page = (Path(directory) / "index.html").read_text()
        self.assertIn('data-seek="1.25"', page)
        self.assertIn("&lt;script&gt;alert(1)&lt;/script&gt;", page)
        self.assertNotIn("<script>alert(1)</script>", page)
        self.assertIn("audio-captions.vtt", page)
        self.assertIn("Automatic recognition may contain errors", page)

    def fixture(self, folder):
        audio = folder / "audio.wav"
        audio.write_bytes(b"deterministic decoded PCM fixture")
        self.record["sourceAudioHash"] = publisher.sha(audio)
        transcript = folder / "recognized.json"
        transcript.write_text(json.dumps(self.record))
        metadata = {"problemId": "pair-indices", "title": "Lesson", "durationSeconds": 3, "mediaHash": "a" * 64, "chapters": [{"title": "Intro", "startSeconds": 0, "narration": "A hash map."}], "production": {}}
        job = {"status": "completed", "prompt_id": "local-job", "workflow_sha256": "b" * 64, "provenance": {"source_audio": {"sha256": publisher.sha(audio), "name": "source.wav", "subfolder": "brainbuilder"}, "server": {"comfyui_version": "0.38.0"}}, "workflow": {"1": {"class_type": "LoadAudio", "inputs": {"audio": "brainbuilder/source.wav"}}, "2": {"class_type": "BrainbuilderTranscribeAudio", "inputs": {"audio": ["1", 0]}}, "3": {"class_type": "BrainbuilderSaveTranscript", "inputs": {"transcript_json": ["2", 0]}}}, "downloads": [{"node": "3", "sha256": publisher.sha(transcript)}]}
        return audio, transcript, metadata, job

    def test_only_matching_completed_job_and_connected_audio_can_publish(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            audio, transcript, metadata, original = self.fixture(folder)
            job_path = folder / "job.json"
            mutations = [lambda j: j.update(status="queued"), lambda j: j["provenance"]["source_audio"].update(sha256="f" * 64), lambda j: j["downloads"][0].update(sha256="f" * 64), lambda j: j["workflow"]["2"]["inputs"].update(audio=["unrelated", 0])]
            for mutate in mutations:
                job = copy.deepcopy(original)
                mutate(job)
                job_path.write_text(json.dumps(job))
                with patch.object(publisher, "metadata_for", return_value=metadata), patch.object(publisher, "extract_audio", return_value=audio), self.assertRaises(ValueError):
                    publisher.publish("pair-indices", transcript, audio, job_path)

    def test_publication_preserves_words_and_binds_assets_to_media(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            audio, transcript, metadata, job = self.fixture(folder)
            job_path = folder / "job.json"
            job_path.write_text(json.dumps(job))
            media = folder / "videos"
            (media / "pair-indices").mkdir(parents=True)
            builder = publisher.builder_module()
            builder.manifest = Mock()
            with patch.object(publisher, "MEDIA", media), patch.object(publisher, "metadata_for", return_value=metadata), patch.object(publisher, "extract_audio", return_value=audio), patch.object(publisher, "builder_module", return_value=builder):
                actual = publisher.publish("pair-indices", transcript, audio, job_path)
            self.assertEqual(actual["text"], self.record["text"])
            self.assertFalse(actual["reviewed"])
            self.assertEqual(actual["provenance"]["workflow"], "comfyui-local")
            self.assertEqual(actual["sourceMediaHash"], metadata["mediaHash"])
            self.assertEqual((media / "pair-indices/audio-transcript.txt").read_text(), "A hash map.\n")
            self.assertIn("WEBVTT", (media / "pair-indices/audio-captions.vtt").read_text())
            self.assertIn("00:00:00,200 --> 00:00:02,800", (media / "pair-indices/audio-captions.srt").read_text())
            builder.manifest.assert_called_once()


if __name__ == "__main__":
    unittest.main()
