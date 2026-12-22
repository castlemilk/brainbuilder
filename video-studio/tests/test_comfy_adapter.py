"""Contract tests against a real local HTTP socket; no ComfyUI/models required."""
import importlib.util
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import math
from pathlib import Path
import shutil
import struct
import subprocess
import sys
import tempfile
import threading
import unittest
import wave
from urllib.parse import parse_qs, urlsplit


ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location("comfy_video", ROOT / "scripts/comfy-video.py")
comfy = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(comfy)

WORKFLOW = {
    "1": {"class_type": "TestTTS", "inputs": {"text": "{{narration}}", "seed": "{{seed}}", "model": "voice.bin"}},
    "2": {"class_type": "SaveAudio", "inputs": {"audio": ["1", 0], "filename_prefix": "{{output_prefix}}"}},
}
VALUES = {"narration": "Look up the complement before saving the current index.", "seed": 42, "output_prefix": "brainbuilder/pair-indices"}
INFO = {
    "TestTTS": {"input": {"required": {"text": ["STRING"], "seed": ["INT", {"min": 0, "max": 100}], "model": [["voice.bin"]]}}, "output": ["AUDIO"]},
    "SaveAudio": {"input": {"required": {"audio": ["AUDIO"], "filename_prefix": ["STRING"]}}, "output_node": True, "output": []},
}
PROMPT_ID = "a3262931-a02a-4fb1-b6d8-680fa49db48c"
TRANSCRIPT = {"schemaVersion": 1, "text": "Look up the complement first.", "segments": [{"id": 1, "startSeconds": 0.0, "endSeconds": 0.9, "text": "Look up the complement first."}]}
TRANSCRIPT_FILES = {
    "recognized.json": json.dumps(TRANSCRIPT).encode(),
    "recognized.txt": b"Look up the complement first.\n",
    "recognized.vtt": b"WEBVTT\n\n1\n00:00:00.000 --> 00:00:00.900\nLook up the complement first.\n",
    "recognized.srt": b"1\n00:00:00,000 --> 00:00:00,900\nLook up the complement first.\n",
}
STT_WORKFLOW = {
    "1": {"class_type": "LoadAudio", "inputs": {"audio": "{{source_audio}}"}},
    "2": {"class_type": "BrainbuilderTranscribeAudio", "inputs": {"audio": ["1", 0], "engine": "{{engine}}", "model_path": "{{model_path}}", "language": "{{language}}", "glossary": "{{glossary}}", "device": "{{device}}", "compute_type": "{{compute_type}}"}},
    "3": {"class_type": "BrainbuilderSaveTranscript", "inputs": {"transcript_json": ["2", 0], "filename_prefix": "{{output_prefix}}"}},
}
STT_VALUES = {"engine": "mlx-whisper", "model_path": "/local/models/whisper-base.en", "language": "en", "glossary": "hash map, complement", "device": "cpu", "compute_type": "int8", "output_prefix": "brainbuilder/pair-indices"}
STT_INFO = {
    "LoadAudio": {"input": {"required": {"audio": [["previous.wav"]]}}, "output": ["AUDIO"]},
    "BrainbuilderTranscribeAudio": {"input": {"required": {"audio": ["AUDIO"], "engine": [["mlx-whisper", "faster-whisper"]], "model_path": ["STRING"], "language": ["STRING"], "device": [["cpu", "cuda"]], "compute_type": [["int8", "int8_float16", "float16", "float32"]]}, "optional": {"glossary": ["STRING"]}}, "output": ["TRANSCRIPT_JSON", "STRING"]},
    "BrainbuilderSaveTranscript": {"input": {"required": {"transcript_json": ["TRANSCRIPT_JSON"], "filename_prefix": ["STRING"]}}, "output_node": True, "output": []},
}


def write_audio(path, *, frames=8000):
    with wave.open(str(path), "wb") as stream:
        stream.setnchannels(1)
        stream.setsampwidth(2)
        stream.setframerate(8000)
        stream.writeframes(b"".join(struct.pack("<h", round(1000 * math.sin(index * math.tau * 440 / 8000))) for index in range(frames)))


class LocalServer:
    def __init__(self):
        self.calls = []
        self.info = json.loads(json.dumps(INFO))
        self.history_reads = 0
        self.mode = "success"
        self.output_refs = {"2": {"audio": [{"filename": "narration.wav", "subfolder": "brainbuilder", "type": "output"}]}}
        self.output_data = {}
        owner = self
        class Handler(BaseHTTPRequestHandler):
            def log_message(self, *_args):
                pass

            def respond(self, value, code=200):
                raw = json.dumps(value).encode()
                self.send_response(code)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)

            def do_GET(self):
                owner.calls.append(("GET", self.path, None))
                path = urlsplit(self.path).path
                if path == "/system_stats":
                    self.respond({"system": {"comfyui_version": "mock-contract", "python_version": "3.11", "argv": ["private-argument"]}, "devices": [{"name": "Mock GPU", "type": "cuda", "vram_total": 1234}]})
                elif path == "/object_info":
                    self.respond(owner.info)
                elif path == "/history/" + PROMPT_ID:
                    owner.history_reads += 1
                    if owner.mode == "pending" or owner.history_reads == 1:
                        self.respond({})
                    elif owner.mode == "failure":
                        self.respond({PROMPT_ID: {"status": {"status_str": "error", "completed": False, "messages": [["execution_error", {"exception_message": "model out of memory"}]]}, "outputs": {}}})
                    elif owner.mode == "interrupted":
                        self.respond({PROMPT_ID: {"status": {"status_str": "success", "completed": False, "messages": [["execution_interrupted", {}]]}, "outputs": {}}})
                    else:
                        self.respond({PROMPT_ID: {"status": {"status_str": "success", "completed": True, "messages": [["execution_success", {}]]}, "outputs": owner.output_refs}})
                elif path == "/view":
                    if owner.mode == "redirect":
                        self.send_response(302)
                        self.send_header("Location", "https://example.com/private-output")
                        self.end_headers()
                    else:
                        filename = parse_qs(urlsplit(self.path).query).get("filename", [""])[0]
                        body = owner.output_data.get(filename, b"RIFF-local-output-contract")
                        self.send_response(200)
                        self.send_header("Content-Type", "application/octet-stream")
                        self.send_header("Content-Length", str(len(body)))
                        self.end_headers()
                        self.wfile.write(body)
                else:
                    self.respond({"error": "not found"}, 404)

            def do_POST(self):
                body = self.rfile.read(int(self.headers["Content-Length"]))
                owner.calls.append(("POST", self.path, body))
                if self.path == "/prompt":
                    if owner.mode == "reject":
                        self.respond({"error": {"message": "invalid model"}, "node_errors": {"1": "missing"}}, 400)
                    else:
                        self.respond({"prompt_id": PROMPT_ID, "number": 3, "node_errors": {}})
                elif self.path == "/upload/image":
                    import re
                    name = re.search(rb'filename="([^"]+)"', body).group(1).decode()
                    self.respond({"name": name, "subfolder": "brainbuilder", "type": "input"})
                else:
                    self.respond({"error": "no global mutation endpoints supported"}, 400)
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.url = f"http://127.0.0.1:{self.server.server_port}"
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def close(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()


class WorkflowTests(unittest.TestCase):
    def test_typed_placeholders_and_explicit_bindings(self):
        rendered = comfy.render_workflow(WORKFLOW, VALUES)
        self.assertEqual(rendered["1"]["inputs"]["seed"], 42)
        self.assertEqual(rendered["2"]["inputs"]["audio"], ["1", 0])
        self.assertEqual(WORKFLOW["1"]["inputs"]["seed"], "{{seed}}")
        exported = {"1": {"class_type": "TestTTS", "inputs": {"text": "replace me", "seed": 0, "model": "voice.bin"}}, "2": WORKFLOW["2"]}
        rendered = comfy.render_workflow(exported, VALUES, {"version": 1, "fields": {"narration": [{"node": "1", "input": "text"}]}})
        self.assertEqual(rendered["1"]["inputs"]["text"], VALUES["narration"])

    def test_canvas_export_missing_values_and_bad_connections_rejected(self):
        with self.assertRaisesRegex(comfy.ComfyError, r"Export \(API\)"):
            comfy.render_workflow({"nodes": []}, {})
        with self.assertRaisesRegex(comfy.ComfyError, "Missing placeholder"):
            comfy.render_workflow(WORKFLOW, {})
        broken = comfy.render_workflow(WORKFLOW, VALUES)
        broken["2"]["inputs"]["audio"] = ["999", 0]
        with self.assertRaisesRegex(comfy.ComfyError, "Invalid connection"):
            comfy.validate_workflow(broken)

    def test_cycle_rejected(self):
        with self.assertRaisesRegex(comfy.ComfyError, "cycle"):
            comfy.render_workflow({"1": {"class_type": "X", "inputs": {"value": ["2", 0]}}, "2": {"class_type": "X", "inputs": {"value": ["1", 0]}}}, {})

    def test_binding_must_target_an_existing_input(self):
        with self.assertRaisesRegex(comfy.ComfyError, "does not exist"):
            comfy.render_workflow(WORKFLOW, VALUES, {"version": 1, "fields": {"narration": [{"node": "1", "input": "typo"}]}})

    def test_invalid_types_and_traversal_rejected(self):
        for values in ({"seed": True}, {"width": -1}, {"fps": float("nan")}, {"output_prefix": "../outside"}, {"unknown": "value"}):
            with self.subTest(values=values), self.assertRaises(comfy.ComfyError):
                comfy.validate_values(values)

    def test_public_cloud_and_redirectable_urls_rejected(self):
        for url in ("https://cloud.comfy.org", "http://8.8.8.8", "http://203.0.113.5", "http://user:pass@localhost:8188", "http://localhost:8188?token=secret", "file:///tmp/server"):
            with self.subTest(url=url), self.assertRaises(comfy.ComfyError):
                comfy.Client(url)
        comfy.Client("http://localhost:8188")
        comfy.Client("http://192.168.1.4:8188/api")

    def test_wan_workflow_dry_run_and_alignment(self):
        workflow = comfy.load_json(ROOT / "video-studio/comfy/wan22-5b-t2v.api.json")
        values = comfy.load_json(ROOT / "video-studio/comfy/intro.values.json")
        rendered = comfy.render_workflow(workflow, values)
        self.assertEqual(rendered["3"]["inputs"]["seed"], 31057)
        self.assertEqual(rendered["58"]["class_type"], "SaveWEBM")
        for updates in ({"width": 513}, {"frames": 48}):
            with self.assertRaisesRegex(comfy.ComfyError, r"4n\+1"):
                comfy.render_workflow(workflow, {**values, **updates})

    def test_export_cli_is_fully_offline(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "rendered.json"
            result = subprocess.run([sys.executable, str(ROOT / "scripts/comfy-video.py"), "--base-url", "http://127.0.0.1:1", "export", "--workflow", str(ROOT / "video-studio/comfy/wan22-5b-t2v.api.json"), "--values", str(ROOT / "video-studio/comfy/intro.values.json"), "--out", str(output)], capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertTrue(json.loads(result.stdout)["dry_run"])
            self.assertTrue(output.is_file())

    def test_pending_audio_chooser_bypass_requires_the_exact_validated_reference(self):
        values = {**STT_VALUES, "source_audio": "brainbuilder/uploaded.wav"}
        rendered = comfy.render_workflow(STT_WORKFLOW, values)
        for pending in (None, {"source_audio": "another.wav"}):
            with self.subTest(pending=pending), self.assertRaisesRegex(comfy.ComfyError, "Unavailable model"):
                comfy.validate_workflow(rendered, STT_INFO, pending_uploads=pending)
        self.assertEqual(comfy.validate_workflow(rendered, STT_INFO, pending_uploads={"source_audio": values["source_audio"]}), ["3"])

    def test_transcript_validation_rejects_binary_json_and_invalid_captions(self):
        invalid = ((b"binary\x00payload", ".txt"), (b"\xff\xfe", ".txt"), (b"{}", ".json"), (b'{"text":"x","segments":[],"score":NaN}', ".json"), (b"WEBVTT\n\nnot timed", ".vtt"), (b"not timed", ".srt"))
        for data, extension in invalid:
            with self.subTest(extension=extension, data=data), self.assertRaises(comfy.ComfyError):
                comfy.validate_transcript(data, extension)
        for name, data in TRANSCRIPT_FILES.items():
            comfy.validate_transcript(data, Path(name).suffix)


class HTTPContractTests(unittest.TestCase):
    def setUp(self):
        self.mock = LocalServer()
        self.directory = tempfile.TemporaryDirectory()
        self.root = Path(self.directory.name)
        self.client = comfy.Client(self.mock.url)
        self.record = self.root / "job.json"
        self.workflow = comfy.render_workflow(WORKFLOW, VALUES)

    def tearDown(self):
        self.mock.close()
        self.directory.cleanup()

    def submit(self):
        return self.client.submit(self.workflow, self.record, {"chapter": "explain-complement", "values": VALUES})

    def wait(self, **kwargs):
        return self.client.wait(self.record, deadline_seconds=1, poll_seconds=0.001, **kwargs)

    def test_doctor_checks_nodes_models_and_does_not_leak_server_argv(self):
        checked = self.client.doctor(self.workflow)
        self.assertTrue(checked["ready"])
        self.assertEqual(checked["output_nodes"], ["2"])
        self.assertNotIn("private-argument", json.dumps(checked))
        self.mock.info["TestTTS"]["input"]["required"]["model"] = [["different.bin"]]
        with self.assertRaisesRegex(comfy.ComfyError, "Unavailable model"):
            self.client.doctor(self.workflow)

    def test_doctor_rejects_missing_class_required_input_and_output_slot(self):
        del self.mock.info["SaveAudio"]
        with self.assertRaisesRegex(comfy.ComfyError, "missing required node"):
            self.client.doctor(self.workflow)
        self.mock.info = json.loads(json.dumps(INFO))
        del self.workflow["1"]["inputs"]["seed"]
        with self.assertRaisesRegex(comfy.ComfyError, "Required input missing"):
            self.client.doctor(self.workflow)
        self.workflow = comfy.render_workflow(WORKFLOW, VALUES)
        self.workflow["2"]["inputs"]["audio"] = ["1", 5]
        with self.assertRaisesRegex(comfy.ComfyError, "Output slot"):
            self.client.doctor(self.workflow)

    def test_cloud_api_node_rejected(self):
        self.mock.info["TestTTS"]["api_node"] = True
        with self.assertRaisesRegex(comfy.ComfyError, "Cloud API node"):
            self.client.doctor(self.workflow)

    def test_submit_poll_download_and_resume_without_duplicate(self):
        accepted = self.submit()
        self.assertEqual(accepted["prompt_id"], PROMPT_ID)
        posted = json.loads(next(body for method, path, body in self.mock.calls if method == "POST" and path == "/prompt"))
        self.assertEqual(posted["prompt"], self.workflow)
        self.assertEqual(posted["extra_data"]["brainbuilder"]["workflow_sha256"], comfy.digest(self.workflow))
        finished = self.wait()
        self.assertEqual(finished["status"], "completed")
        self.assertGreaterEqual(self.mock.history_reads, 2)
        downloads = self.client.download(self.record, self.root / "media")
        self.assertEqual(Path(downloads[0]["path"]).read_bytes(), b"RIFF-local-output-contract")
        self.assertEqual(downloads, self.client.download(self.record, self.root / "media"))
        with self.assertRaisesRegex(comfy.ComfyError, "already exists"):
            self.submit()
        self.assertEqual(sum(method == "POST" and path == "/prompt" for method, path, _ in self.mock.calls), 1)
        self.assertFalse(any(path in {"/interrupt", "/queue", "/free", "/history"} and method == "POST" for method, path, _ in self.mock.calls))

    def test_failure_and_interruption_are_terminal(self):
        for mode in ("failure", "interrupted"):
            with self.subTest(mode=mode):
                self.mock.mode, self.mock.history_reads = mode, 0
                self.record.unlink(missing_ok=True)
                self.submit()
                with self.assertRaisesRegex(comfy.ComfyError, "execution failed"):
                    self.wait()
                self.assertEqual(comfy.load_json(self.record)["status"], "failed")

    def test_deadline_keeps_job_running_and_record_can_resume(self):
        self.mock.mode = "pending"
        self.submit()
        with self.assertRaisesRegex(comfy.ComfyError, "left running"):
            self.client.wait(self.record, deadline_seconds=0.015, poll_seconds=0.002)
        self.assertEqual(comfy.load_json(self.record)["status"], "poll_timeout")
        self.mock.mode = "success"
        self.assertEqual(self.wait()["status"], "completed")
        self.assertEqual(sum(method == "POST" for method, _, _ in self.mock.calls), 1)

    def test_rejected_submission_leaves_intent_and_blocks_duplicate(self):
        self.mock.mode = "reject"
        with self.assertRaisesRegex(comfy.ComfyError, "HTTP 400"):
            self.submit()
        self.assertEqual(comfy.load_json(self.record)["status"], "submission_unknown")
        with self.assertRaisesRegex(comfy.ComfyError, "already exists"):
            self.submit()

    def test_download_finds_native_video_legacy_gifs_and_audio(self):
        self.mock.output_refs = {"2": {"images": [{"filename": "native.webm", "subfolder": "nested/video", "type": "output"}], "gifs": [{"filename": "legacy.mp4", "subfolder": "", "type": "output"}], "audio": [{"filename": "tts.flac", "subfolder": "", "type": "output"}]}}
        self.submit()
        self.wait()
        downloads = self.client.download(self.record, self.root / "media")
        self.assertEqual(len(downloads), 3)
        self.assertEqual(downloads, self.client.download(self.record, self.root / "media"))
        queries = [parse_qs(urlsplit(path).query) for method, path, _ in self.mock.calls if path.startswith("/view?")]
        self.assertEqual({query["filename"][0] for query in queries}, {"native.webm", "legacy.mp4", "tts.flac"})

    def test_path_traversal_and_active_output_rejected_before_view(self):
        for name, folder in (("../outside.wav", ""), ("narration.wav", "../../outside"), ("page.html", ""), ("C:\\outside.wav", "")):
            with self.subTest(name=name, folder=folder):
                self.record.unlink(missing_ok=True)
                self.mock.history_reads = 0
                self.mock.output_refs = {"2": {"audio": [{"filename": name, "subfolder": folder, "type": "output"}]}}
                self.submit()
                self.wait()
                with self.assertRaises(comfy.ComfyError):
                    self.client.download(self.record, self.root / "media")
        self.assertFalse(any(path.startswith("/view?") for _, path, _ in self.mock.calls))

    def test_download_size_bound_and_redirect_rejected(self):
        self.submit()
        self.wait()
        limited = comfy.Client(self.mock.url, max_download_bytes=4)
        with self.assertRaisesRegex(comfy.ComfyError, "download limit"):
            limited.download(self.record, self.root / "limited")
        self.assertEqual(list((self.root / "limited").iterdir()), [])
        self.mock.mode = "redirect"
        with self.assertRaisesRegex(comfy.ComfyError, "redirected"):
            self.client.download(self.record, self.root / "redirect")

    def test_output_symlink_cannot_escape_destination(self):
        self.submit()
        self.wait()
        first = self.client.download(self.record, self.root / "media")[0]
        target = Path(first["path"])
        target.unlink()
        outside = self.root / "outside.wav"
        outside.write_bytes(b"original")
        target.symlink_to(outside)
        with self.assertRaisesRegex(comfy.ComfyError, "escapes destination"):
            self.client.download(self.record, self.root / "media")
        self.assertEqual(outside.read_bytes(), b"original")

    def test_source_frame_upload_is_content_named_and_does_not_overwrite(self):
        image = self.root / "source.png"
        image.write_bytes(b"\x89PNG\r\n\x1a\nmock-image")
        reference = self.client.upload_image(image)
        second = self.client.upload_image(image)
        self.assertEqual(reference, second)
        self.assertTrue(reference["name"].startswith("brainbuilder_"))
        body = next(body for method, path, body in self.mock.calls if method == "POST" and path == "/upload/image")
        self.assertIn(b'name="overwrite"\r\n\r\nfalse', body)
        self.assertIn(b'name="subfolder"\r\n\r\nbrainbuilder', body)

    def test_cli_i2v_upload_binding_submission_and_download(self):
        image = self.root / "frame.png"
        image.write_bytes(b"\x89PNG\r\n\x1a\nmock-frame")
        workflow = json.loads(json.dumps(WORKFLOW))
        workflow["9"] = {"class_type": "LoadImage", "inputs": {"image": "{{source_image}}"}}
        workflow["1"]["inputs"]["image"] = ["9", 0]
        self.mock.info["LoadImage"] = {"input": {"required": {"image": [["old-frame.png"]]}}, "output": ["IMAGE", "MASK"]}
        path = self.root / "i2v.api.json"
        comfy.atomic_json(path, workflow)
        values_path = self.root / "values.json"
        comfy.atomic_json(values_path, VALUES)
        result = subprocess.run([sys.executable, str(ROOT / "scripts/comfy-video.py"), "--base-url", self.mock.url, "submit", "--workflow", str(path), "--values", str(values_path), "--source-image", str(image), "--record", str(self.record), "--wait", "--deadline", "1", "--poll-interval", "0.001", "--download-dir", str(self.root / "media")], capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        saved = comfy.load_json(self.record)
        self.assertEqual(saved["status"], "completed")
        self.assertEqual(saved["workflow"]["9"]["inputs"]["image"], "brainbuilder/" + saved["provenance"]["source_image"]["name"])
        self.assertEqual(saved["provenance"]["source_image"]["sha256"], comfy.hashlib.sha256(image.read_bytes()).hexdigest())
        self.assertEqual(len(saved["downloads"]), 1)
        methods = [path for method, path, _ in self.mock.calls if method == "POST"]
        self.assertEqual(methods, ["/upload/image", "/prompt"])

    def test_invalid_image_signature_rejected_before_upload(self):
        image = self.root / "not-really.png"
        image.write_text("<script>bad</script>")
        with self.assertRaisesRegex(comfy.ComfyError, "file signature"):
            self.client.upload_image(image)
        self.assertFalse(self.mock.calls)

    def test_resume_rejects_other_server_record(self):
        self.submit()
        record = comfy.load_json(self.record)
        record["base_url"] = "http://127.0.0.1:9999"
        comfy.atomic_json(self.record, record)
        with self.assertRaisesRegex(comfy.ComfyError, "different ComfyUI"):
            self.wait()

    @unittest.skipUnless(shutil.which("ffprobe"), "Source audio validation requires FFprobe")
    def test_audio_upload_verifies_stream_hash_and_generic_upload_contract(self):
        audio = self.root / "actual.wav"
        write_audio(audio)
        reference = self.client.upload_audio(audio)
        self.assertEqual(reference["sha256"], comfy.hashlib.sha256(audio.read_bytes()).hexdigest())
        self.assertTrue(reference["name"].startswith("brainbuilder_audio_"))
        body = next(body for method, path, body in self.mock.calls if method == "POST" and path == "/upload/image")
        self.assertIn(b'name="image"; filename="brainbuilder_audio_', body)
        self.assertIn(b'name="overwrite"\r\n\r\nfalse', body)
        self.assertIn(audio.read_bytes(), body)
        self.assertFalse(any(path == "/upload/audio" for _, path, _ in self.mock.calls))

    @unittest.skipUnless(shutil.which("ffprobe"), "Source audio validation requires FFprobe")
    def test_invalid_audio_payloads_and_empty_wave_rejected_before_upload(self):
        invalid = self.root / "fake.wav"
        for payload in (b"<script>not audio</script>", b"RIFFxxxxWAVEbad header"):
            invalid.write_bytes(payload)
            with self.subTest(payload=payload), self.assertRaises(comfy.ComfyError):
                self.client.upload_audio(invalid)
        write_audio(invalid, frames=0)
        with self.assertRaisesRegex(comfy.ComfyError, "valid audio stream"):
            self.client.upload_audio(invalid)
        with invalid.open("wb") as stream:
            stream.truncate(comfy.MAX_AUDIO_BYTES + 1)
        with self.assertRaisesRegex(comfy.ComfyError, "128 MiB"):
            self.client.upload_audio(invalid)
        self.assertFalse(self.mock.calls)

    def test_recognized_transcript_files_download_with_hashes_and_resume(self):
        self.mock.output_refs = {"3": {"transcripts": [{"filename": name, "subfolder": "brainbuilder", "type": "output"} for name in TRANSCRIPT_FILES]}}
        self.mock.output_data = dict(TRANSCRIPT_FILES)
        self.submit()
        self.wait()
        downloads = self.client.download(self.record, self.root / "transcripts")
        self.assertEqual(len(downloads), 4)
        for item in downloads:
            data = TRANSCRIPT_FILES[item["reference"]["filename"]]
            self.assertEqual(Path(item["path"]).read_bytes(), data)
            self.assertEqual(item["sha256"], comfy.hashlib.sha256(data).hexdigest())
        self.assertEqual(downloads, self.client.download(self.record, self.root / "transcripts"))

    def test_transcript_output_must_use_output_storage_and_transcript_group(self):
        for key, kind in (("images", "output"), ("transcripts", "input"), ("transcripts", "temp")):
            with self.subTest(key=key, kind=kind):
                self.record.unlink(missing_ok=True)
                self.mock.history_reads = 0
                self.mock.output_refs = {"3": {key: [{"filename": "recognized.json", "subfolder": "", "type": kind}]}}
                self.submit()
                self.wait()
                with self.assertRaisesRegex(comfy.ComfyError, "Unsupported media reference"):
                    self.client.download(self.record, self.root / "transcripts")
        self.assertFalse(any(path.startswith("/view?") for _, path, _ in self.mock.calls))

    def test_transcript_size_limit_and_invalid_utf8_leave_no_partial_file(self):
        self.mock.output_refs = {"3": {"transcripts": [{"filename": "recognized.txt", "subfolder": "", "type": "output"}]}}
        self.submit()
        self.wait()
        for data, message in ((b"x" * (comfy.MAX_TRANSCRIPT_BYTES + 1), "download limit"), (b"\xff", "UTF-8")):
            self.mock.output_data["recognized.txt"] = data
            with self.subTest(message=message), self.assertRaisesRegex(comfy.ComfyError, message):
                self.client.download(self.record, self.root / "transcripts")
            self.assertEqual(list((self.root / "transcripts").iterdir()), [])

    @unittest.skipUnless(shutil.which("ffprobe"), "Source audio validation requires FFprobe")
    def test_cli_stt_upload_binding_submission_transcripts_and_provenance(self):
        audio = self.root / "source.wav"
        write_audio(audio)
        self.mock.info = json.loads(json.dumps(STT_INFO))
        self.mock.output_data = dict(TRANSCRIPT_FILES)
        self.mock.output_refs = {"3": {"transcripts": [{"filename": name, "subfolder": "brainbuilder", "type": "output"} for name in TRANSCRIPT_FILES]}}
        path = self.root / "stt.api.json"
        values_path = self.root / "values.json"
        comfy.atomic_json(path, STT_WORKFLOW)
        comfy.atomic_json(values_path, STT_VALUES)
        result = subprocess.run([sys.executable, str(ROOT / "scripts/comfy-video.py"), "--base-url", self.mock.url, "submit", "--workflow", str(path), "--values", str(values_path), "--source-audio", str(audio), "--record", str(self.record), "--wait", "--deadline", "2", "--poll-interval", "0.001", "--download-dir", str(self.root / "transcripts")], capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        saved = comfy.load_json(self.record)
        self.assertEqual(saved["status"], "completed")
        uploaded = saved["provenance"]["source_audio"]
        self.assertEqual(uploaded["sha256"], comfy.hashlib.sha256(audio.read_bytes()).hexdigest())
        self.assertEqual(saved["workflow"]["1"]["inputs"]["audio"], "brainbuilder/" + uploaded["name"])
        self.assertEqual(saved["workflow"]["2"]["inputs"]["engine"], "mlx-whisper")
        self.assertEqual(len(saved["downloads"]), 4)
        self.assertEqual([path for method, path, _ in self.mock.calls if method == "POST"], ["/upload/image", "/prompt"])


if __name__ == "__main__":
    unittest.main()
