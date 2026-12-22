# Audio-derived transcripts

The three rendered walkthroughs now have transcripts recognized from their actual MP4 audio. The published set uses MLX Whisper small.en on Apple Silicon, through the real local ComfyUI graph `LoadAudio` → `BrainbuilderTranscribeAudio` → `BrainbuilderSaveTranscript`. It produces plain text, JSON with timed segments, WebVTT and SubRip captions. These are original recordings narrated with macOS Samantha; ComfyUI performs speech recognition, not voice generation or diffusion rendering.

Open the revealed solution on web or native to read **Audio transcript**. Web and the standalone watch page let you seek to a recognized segment. Native keeps the recognized text in its bundled catalog and opens the responsive watch page for video playback. Authored explanation notes remain available separately. Recognition may mishear code names, numbers or notation; the exported record has `reviewed: false` and does not claim human correction. Optional audio-derived captions are a separate track from the authored captions already burned into the video.

## Verified local execution

On 5 October 2026, ComfyUI 0.38.0, Python 3.13.15, mlx-whisper 0.4.3 and MLX 0.32.3 executed all three recordings with both base.en and small.en. The server runs at `http://127.0.0.1:8188`; it is a local service. Public deployment serves the resulting media and transcript assets, without exposing ComfyUI or model weights.

| Published walkthrough | Audio length | small.en processing | Timed cues | Script word error rate |
| --- | ---: | ---: | ---: | ---: |
| Pair indices | 293.691 s | 4.896 s | 98 | 6.49% |
| Meeting schedule | 324.180 s | 4.365 s | 109 | 4.30% |
| Weighted distances | 337.808 s | 4.775 s | 104 | 7.32% |

The approximately 16 minutes of audio took 14.036 seconds of measured model processing in these sequential runs on an arm64 Mac with 128 GiB RAM. Timing includes local decoding, model loading, inference and cue normalization. Run order and warmed caches differ; these measurements do not establish that a larger model is inherently faster or predict another machine's performance. All six graphs completed and their four export formats downloaded successfully. Full model revisions, weight hashes, prompt IDs, workflow hashes and base.en comparisons are in [`video-studio/transcription-verification.json`](../video-studio/transcription-verification.json).

The comparison counts word edits against the authored narration after lowercasing and ignoring punctuation. It does not normalize spoken numbers or code spellings, and authored text is not an independently annotated recording. Use it to locate possible recognition problems, not as a human-reviewed accuracy certificate. small.en improved this comparison for all three recordings and supplies the current published transcripts.

The portable faster-whisper backend is contract-tested with local model loading, CPU int8 and CUDA options. Actual faster-whisper/CUDA model inference has not been benchmarked here. The MLX backend selects Apple's Metal device internally; its `device` and `compute_type` workflow fields apply only when choosing faster-whisper. See the primary [MLX Whisper implementation](https://github.com/ml-explore/mlx-examples/tree/main/whisper) and [faster-whisper implementation](https://github.com/SYSTRAN/faster-whisper) for their backend requirements.

## Start the installed server

Run from the repository root:

```sh
npm run videos:comfy:start
```

Leave that terminal running, then check the server from another terminal:

```sh
npm run videos:comfy -- doctor
```

The launcher uses the isolated environment below, binds loopback, enables ComfyUI's offline mode, disables automatic browser launch and loads only this project's whitelisted speech nodes. It sets `HF_HUB_OFFLINE=1` and keeps Hugging Face cache files under ignored `video-studio/work/hf-cache`. It does not install software or models. Use `npm run videos:comfy:start -- --port 8189` if the default port is occupied, and pass `--base-url http://127.0.0.1:8189` before the adapter subcommand. Only loopback or private LAN server URLs are accepted by the adapter.

## Fresh Apple Silicon setup

The current installation lives in ignored `video-studio/work`. For a fresh checkout, install Git, uv and FFmpeg/FFprobe first. The following pins the official ComfyUI source and tested main backend packages; ComfyUI's remaining dependency set comes from that source revision's requirements file.

```sh
COMFY_REV=5c460d8172fe30761ff67c0df3d5643bb74e0d70
COMFY_DIR="video-studio/work/comfyui-source/ComfyUI-$COMFY_REV"
mkdir -p video-studio/work/comfyui-source
git clone --filter=blob:none --no-checkout https://github.com/Comfy-Org/ComfyUI "$COMFY_DIR"
git -C "$COMFY_DIR" checkout --detach "$COMFY_REV"

uv venv --python 3.13.15 video-studio/work/stt-venv
uv pip install --python video-studio/work/stt-venv/bin/python \
  -r "$COMFY_DIR/requirements.txt" \
  -r video-studio/comfy/custom_nodes/brainbuilder_stt/requirements-mlx.txt \
  mlx==0.32.3 torch==2.14.1 numpy==2.5.3 huggingface-hub==1.33.0

python3 - <<'PY'
import json
from pathlib import Path
revision = "5c460d8172fe30761ff67c0df3d5643bb74e0d70"
record = {
    "repository": "https://github.com/Comfy-Org/ComfyUI",
    "revision": revision,
    "path": str((Path("video-studio/work/comfyui-source") / ("ComfyUI-" + revision)).resolve()),
}
Path("video-studio/work/comfyui-install.json").write_text(json.dumps(record, indent=2) + "\n")
PY
```

`start-comfy-stt.py` requires this installation record and links `video-studio/comfy/custom_nodes/brainbuilder_stt` into the pinned server's `custom_nodes` directory. It checks that an existing node link resolves to this project. The environment is separate from the application's Node/Go dependencies and from any other ComfyUI installation.

Download the two compared local models explicitly during setup. The weights are approximately 143.7 MB for base.en and 481.3 MB for small.en, about 625 MB together. This step contacts Hugging Face to fetch the pinned public weights; recording audio is not sent anywhere.

```sh
video-studio/work/stt-venv/bin/python - <<'PY'
import hashlib
import json
from pathlib import Path
from huggingface_hub import snapshot_download

evidence = json.loads(Path("video-studio/transcription-verification.json").read_text())
for model in evidence["models"]:
    destination = Path("video-studio/work/models") / model["name"].split("/")[-1]
    snapshot_download(
        repo_id=model["name"], revision=model["revision"],
        allow_patterns=["config.json", "weights.npz"],
        local_dir=str(destination),
    )
    weights = destination / "weights.npz"
    with weights.open("rb") as handle:
        checksum = hashlib.file_digest(handle, "sha256").hexdigest()
    if weights.stat().st_size != model["weightsBytes"] or checksum != model["weightsSha256"]:
        raise RuntimeError("Downloaded weights differ from the verified model")
    (destination / "model-provenance.json").write_text(json.dumps(model, indent=2) + "\n")
    print(destination.resolve())
PY
```

Inference requires an existing directory containing `config.json` and MLX weights. A Hugging Face repository name, URL or missing path is rejected instead of triggering a model download. Keep `model-provenance.json` with the model to preserve its public name and revision in exports. For faster-whisper, install its separate `requirements-faster-whisper.txt` and supply a local CTranslate2 model containing `config.json`, `model.bin` and `tokenizer.json`; CPU `int8` is the portable starting configuration. CUDA additionally needs compatible cuBLAS 12 and cuDNN 9 as described by the backend source. Those hardware paths remain unbenchmarked here.

## Extract, transcribe and import a ComfyUI job

The production CLI extracts 16 kHz mono PCM from the current released MP4, recording both media and audio hashes. Omit `--problem` to extract all rendered walkthroughs, or repeat it for several IDs:

```sh
npm run videos:transcribe -- extract --problem pair-indices
```

Submit the native audio graph against the already running local server. Choose the installed small.en directory to reproduce the published model:

```sh
STT_MODEL="$(pwd)/video-studio/work/models/whisper-small.en-mlx"
STT_AUDIO="$(pwd)/video-studio/work/transcripts/pair-indices/source-audio.wav"

python3 scripts/comfy-video.py doctor \
  --workflow video-studio/comfy/custom_nodes/brainbuilder_stt/stt.api.json \
  --values video-studio/comfy/custom_nodes/brainbuilder_stt/stt.values.json \
  --set "model_path=$STT_MODEL" --source-audio "$STT_AUDIO"

python3 scripts/comfy-video.py submit \
  --workflow video-studio/comfy/custom_nodes/brainbuilder_stt/stt.api.json \
  --values video-studio/comfy/custom_nodes/brainbuilder_stt/stt.values.json \
  --set "model_path=$STT_MODEL" \
  --set 'output_prefix=brainbuilder/transcripts/pair-indices' \
  --source-audio "$STT_AUDIO" \
  --record video-studio/work/transcripts/pair-indices/comfy-small.job.json \
  --wait --deadline 1200 \
  --download-dir video-studio/work/transcripts/pair-indices/comfy-small
```

Use a fresh job record name for a new submission. If waiting times out or disconnects, retain the job record and resume its exact prompt; the adapter never clears another job's queue or interrupts global execution:

```sh
python3 scripts/comfy-video.py resume \
  --record video-studio/work/transcripts/pair-indices/comfy-small.job.json \
  --deadline 1200 \
  --download-dir video-studio/work/transcripts/pair-indices/comfy-small
```

Import the downloaded JSON using the actual collision-resistant path printed by the adapter:

```sh
npm run videos:transcribe -- publish \
  --problem pair-indices \
  --transcript /absolute/path/to/downloaded-recognition.json \
  --source-audio "$STT_AUDIO" \
  --comfy-record video-studio/work/transcripts/pair-indices/comfy-small.job.json
```

Publishing re-extracts the current MP4 and requires the supplied audio bytes to match. For a Comfy job it also requires completed history, the recorded uploaded audio hash, the connected load/recognize/save graph and a matching downloaded JSON hash. Timed cues must have consecutive IDs, finite ordered timestamps and stay within the video. Publication rebuilds the watch page, manifest and shared catalog; it does not deploy automatically. Re-rendering or inserting a video intro changes the audio/media, so regenerate and re-import transcripts for that derivative.

Published files are `audio-transcript.txt`, `audio-transcript.json`, `audio-captions.vtt` and `audio-captions.srt` under `apps/web/public/videos/<problem>/`. Authored `transcript.md` and `captions.vtt` remain the explanation and original caption sources. JSON includes recognition engine/model, duration, source-media binding, local workflow provenance, comparison metrics and `reviewed: false`. Private production intermediates and model weights remain in ignored `video-studio/work`.

## Standalone inference

The same local recognition engine can run without ComfyUI. The CLI automatically re-enters `video-studio/work/stt-venv` when its requested backend is missing from the current Python environment and that isolated environment exists. It does not create an environment or install packages:

```sh
npm run videos:transcribe -- transcribe \
  --problem pair-indices \
  --engine mlx-whisper \
  --model-path "$(pwd)/video-studio/work/models/whisper-small.en-mlx" \
  --language en \
  --glossary 'JavaScript, Python, hash map, complement' \
  --publish
```

Omit `--publish` to keep `recognized.json` in the work directory for review before import. Omit `--problem` to process all rendered videos. A terminology hint is bounded to 512 characters and 64 words; never feed the full authored narration to force agreement. Standalone exports are labeled `standalone-local`, while imported real graph outputs retain `comfyui-local` prompt/workflow provenance. Audio decoding is local and bounded to 30 minutes; model weights and tokenizers must already exist on disk.

## Review and verification

Use [`video-studio/prompts/transcript-review.md`](../video-studio/prompts/transcript-review.md) to review recognition against the actual recording and the authored explanation. Preserve the raw recognized words and timestamps. A correction needs an explicit edited derivative and review history; copying the authored script over recognition does not verify what was spoken.

```sh
python3 -W error::ResourceWarning -m unittest discover -s video-studio/tests
npm test -w apps/web
npm test -w apps/mobile
npm run typecheck -w apps/web
npm run typecheck -w apps/mobile
```

Final implementation checks passed 69 Python tests, 88 web tests and 66 native tests, plus typechecks and offline iOS/Android exports with bundled recognized text. Tests cover finite timestamps, cue text preservation, silence rejection, offline model loading, upload/download contracts, source provenance, stale import rejection, safe export, seeking and the rule that watching never marks a problem solved. Actual MLX inference was additionally verified through six real local ComfyUI jobs. Some agent sandboxes need approval to bind localhost for contract tests or access the Apple Metal device; those restrictions do not imply a failed model result.
