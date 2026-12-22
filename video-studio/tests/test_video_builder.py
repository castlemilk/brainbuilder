"""Protect source grounding and measured caption/video production contracts."""
import importlib.util
import json
import shutil
import subprocess
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("video_builder", ROOT / "scripts/build-coding-videos.py")
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)


class VideoBuilderTests(unittest.TestCase):
    def setUp(self):
        self.script = json.loads((ROOT / "video-studio/scripts/pair-indices.json").read_text())

    def check_script(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "script.json"
            path.write_text(json.dumps(self.script))
            return builder.read_script(path)

    def test_all_authored_scripts_are_grounded_in_current_public_source(self):
        for path in (ROOT / "video-studio/scripts").glob("*.json"):
            self.assertTrue(builder.read_script(path)["chapters"])

    def test_stale_catalog_blocks_unreviewed_render(self):
        self.script["source"]["catalogSha256"] = "0" * 64
        with self.assertRaisesRegex(ValueError, "Stale source hash"):
            self.check_script()

    def test_changed_reference_logic_is_rejected(self):
        chapter = next(c for c in self.script["chapters"] if c.get("code"))
        chapter["code"] = "function twoSum() { return [0,0]; }"
        with self.assertRaisesRegex(ValueError, "exact public reference"):
            self.check_script()

    def test_highlights_cannot_reference_invisible_lines(self):
        chapter = next(c for c in self.script["chapters"] if c.get("code"))
        chapter["highlightLines"] = [999]
        with self.assertRaisesRegex(ValueError, "exceeds"):
            self.check_script()

    def test_captions_preserve_spoken_words_and_readable_chunk_size(self):
        text = self.script["chapters"][0]["narration"]
        chunks = builder.caption_chunks(text)
        self.assertEqual(" ".join(chunks).split(), text.split())
        self.assertTrue(all(0 < len(chunk.split()) <= 18 for chunk in chunks))

    def test_duplicate_chapter_ids_are_rejected(self):
        self.script["chapters"][1]["id"] = self.script["chapters"][0]["id"]
        with self.assertRaisesRegex(ValueError, "unique"):
            self.check_script()

    def test_timestamp_has_real_millisecond_boundaries(self):
        self.assertEqual(builder.timestamp(61.125), "00:01:01.125")
        self.assertEqual(builder.timestamp(3600), "01:00:00.000")

    def test_empty_speech_service_output_is_detected(self):
        with patch.object(builder, "probe", return_value={"format": {"duration": "0"}}):
            with self.assertRaisesRegex(ValueError, "No audio/video duration"):
                builder.duration(Path("empty.aiff"))

    def test_watch_page_escapes_authored_text_and_has_real_controls(self):
        metadata = {"title": "<script>bad</script>", "problemId": "pair-indices", "chapters": [{"title": "A < B", "startSeconds": 0, "narration": "<b>narration</b>"}]}
        with tempfile.TemporaryDirectory() as tmp:
            builder.write_watch_page(Path(tmp), metadata)
            page = (Path(tmp) / "index.html").read_text()
        self.assertIn("&lt;script&gt;bad&lt;/script&gt;", page)
        self.assertIn('kind="captions"', page)
        self.assertIn('controls playsinline', page)
        self.assertIn('data-seek="0"', page)
        self.assertNotIn("<b>narration</b>", page)

    @unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"), "Requires local FFmpeg")
    def test_real_intro_composition_preserves_audio_and_shifts_caption_chapters(self):
        from PIL import Image
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            media = root / "apps/web/public/videos"
            out = media / "pair-indices"
            out.mkdir(parents=True)
            (root / "packages/learning-model/src").mkdir(parents=True)
            movie, clip = out / "walkthrough.mp4", root / "decorative-test.mp4"
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "color=c=gray:s=1280x720:r=24:d=1.5", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=22050:duration=1.5", "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac", "-shortest", str(movie)], check=True, timeout=30)
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "color=c=blue:s=1280x720:r=24:d=1.1", "-c:v", "libx264", "-preset", "ultrafast", str(clip)], check=True, timeout=30)
            Image.new("RGB", (1280, 720), "gray").save(out / "poster.jpg")
            (out / "captions.vtt").write_text("WEBVTT\n\n1\n00:00:00.000 --> 00:00:01.500\nSynthetic test fixture.\n")
            (out / "transcript.md").write_text("Synthetic test fixture.")
            metadata = {"problemId": "pair-indices", "title": "Synthetic test fixture", "src": "/videos/pair-indices/walkthrough.mp4", "watchUrl": "/videos/pair-indices/index.html", "poster": "/videos/pair-indices/poster.jpg", "captions": "/videos/pair-indices/captions.vtt", "transcript": "/videos/pair-indices/transcript.md", "durationSeconds": builder.duration(movie), "sourceHash": builder.sha(builder.CATALOG), "mediaHash": builder.sha(movie), "chapters": [{"id": "fixture", "title": "Fixture", "narration": "Synthetic test fixture.", "startSeconds": 0, "endSeconds": 1.5}], "production": {"comfyUsed": False}}
            (out / "metadata.json").write_text(json.dumps(metadata))
            with patch.object(builder, "ROOT", root), patch.object(builder, "MEDIA", media), patch.object(builder, "STUDIO", root / "video-studio"):
                builder.compose_intro("pair-indices", clip, 1)
                actual = json.loads((out / "metadata.json").read_text())
                self.assertAlmostEqual(actual["durationSeconds"], 2.5, delta=.1)
                self.assertEqual(actual["chapters"][0]["startSeconds"], 1)
                self.assertIn("00:00:01.000 --> 00:00:02.500", (out / "captions.vtt").read_text())
                self.assertTrue(any(s["codec_type"] == "audio" for s in builder.probe(movie)["streams"]))
                self.assertFalse(actual["production"]["comfyUsed"])
                with self.assertRaisesRegex(ValueError, "already has an intro"):
                    builder.compose_intro("pair-indices", clip, 1)


if __name__ == "__main__":
    unittest.main()
