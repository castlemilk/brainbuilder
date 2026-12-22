# Local ComfyUI video production

`scripts/comfy-video.py` connects the walkthrough production pipeline to a local ComfyUI server. It uses Python's standard library and accepts exported API workflows for video, image, speech generation or speech recognition. Audio upload validation additionally requires FFprobe from FFmpeg. The adapter does not install ComfyUI, download models or call a cloud API.

Keep the actual algorithm walkthrough, code, labels, execution results and captions in the deterministic renderer. Use generated footage for optional introductions, backgrounds and transitions. The included prompt explicitly excludes lettering, numbers and code: generative video can change those details between frames. Feed each chapter's approved narration to a local TTS workflow when a compatible speech model is available.

## Current local readiness

On 5 October 2026, the isolated ComfyUI 0.38.0 server started successfully at `http://127.0.0.1:8188`. Source revision `5c460d8172fe30761ff67c0df3d5643bb74e0d70` and its Python 3.13.15 environment live under ignored `video-studio/work`. Six real speech-to-text graphs completed: all three released recordings with MLX Whisper base.en, then all three with small.en. Four transcript formats downloaded for each run. The current published set uses small.en and 98, 109 and 104 word-timed cues respectively. See [audio transcript production](audio-transcripts.md) for reproducible setup, local model paths, timings and accuracy limitations.

ComfyUI remains a loopback service; public deployment serves completed video/transcript assets. Original narration is still the macOS Samantha voice. Actual ComfyUI TTS or Wan2.2 diffusion inference has not been performed, and faster-whisper/CUDA inference remains unbenchmarked. Historical discovery before this isolated installation is retained in `video-studio/comfy/provenance.json` alongside the current speech-to-text evidence.

Start the installed isolated speech server using `npm run videos:comfy:start`, or start an existing ComfyUI installation using its normal local launch method. Then run this from the repository root:

```sh
python3 scripts/comfy-video.py doctor
```

Use a different loopback port or private LAN IP when needed:

```sh
python3 scripts/comfy-video.py --base-url http://192.168.1.20:8188 doctor
```

The adapter reads `/system_stats` and `/object_info`. Its report includes the server version, available devices and node count; it excludes server process arguments. Environment HTTP proxies, HTTP redirects, public hosts and nodes marked as cloud API nodes are disabled. Use local custom nodes you have reviewed: a custom node can contain its own network code.

## Included video workflow

The two API templates in `video-studio/comfy/` follow the [official Wan2.2 5B recipe](https://docs.comfy.org/tutorials/video/wan/wan2_2), with a native `SaveWEBM` output reviewed against [ComfyUI's video nodes](https://github.com/Comfy-Org/ComfyUI/blob/master/comfy_extras/nodes_video.py). One template generates from text; the other also binds an uploaded starting frame.

This recipe requires local models in these ComfyUI model folders:

| Folder | Default filename |
| --- | --- |
| `models/diffusion_models` | `wan2.2_ti2v_5B_fp16.safetensors` |
| `models/vae` | `wan2.2_vae.safetensors` |
| `models/text_encoders` | `umt5_xxl_fp8_e4m3fn_scaled.safetensors` |

The values file allows different installed filenames. Hardware, model precision and node versions determine compatibility; the adapter checks the node classes and advertised model choices before submission. The sample is 512×288, 49 frames, 24 fps: approximately two seconds of footage. Wan22 dimensions must be multiples of 32 and the frame count must be `4n+1`. This sample is a smoke workload, not an end-to-end teaching video.

Export a fully bound graph without contacting a server:

```sh
python3 scripts/comfy-video.py export \
  --workflow video-studio/comfy/wan22-5b-t2v.api.json \
  --values video-studio/comfy/intro.values.json \
  --out artifacts/comfy/intro.rendered.api.json
```

Check the actual server's compatibility:

```sh
python3 scripts/comfy-video.py doctor \
  --workflow video-studio/comfy/wan22-5b-t2v.api.json \
  --values video-studio/comfy/intro.values.json
```

Submit once, wait for up to 20 minutes and download the result:

```sh
python3 scripts/comfy-video.py submit \
  --workflow video-studio/comfy/wan22-5b-t2v.api.json \
  --values video-studio/comfy/intro.values.json \
  --record artifacts/comfy/intro.job.json \
  --wait --deadline 1200 \
  --download-dir artifacts/comfy/media
```

For image-to-video, use a decorative background frame without code, numbers or algorithm state. Keep the exact teaching overlays in the deterministic renderer:

```sh
python3 scripts/comfy-video.py submit \
  --workflow video-studio/comfy/wan22-5b-i2v.api.json \
  --values video-studio/comfy/intro.values.json \
  --source-image /absolute/path/to/decorative-background.png \
  --record artifacts/comfy/chapter-intro.job.json \
  --wait --download-dir artifacts/comfy/media
```

The source frame uploads through `/upload/image` into the server's `brainbuilder` input subfolder. Its filename comes from its content hash, with overwrite disabled. PNG, JPEG and WebP inputs are accepted up to 50 MiB. The returned server filename is bound into `LoadImage` before submission. `export` with a source image only computes the intended binding and does not upload anything.

## Speech-to-text workflow

The Brainbuilder custom nodes transcribe actual audio using a local cached MLX Whisper model on Apple Silicon, or faster-whisper with CPU int8 / compatible CUDA precision. Install the custom nodes and backend dependencies using [audio transcript production](audio-transcripts.md); importing a workflow does not install a model. Models must already exist at the selected local path, and these nodes do not download weights during transcription.

The API graph uses native `LoadAudio` → `BrainbuilderTranscribeAudio` → `BrainbuilderSaveTranscript`. Bind `source_audio` to `LoadAudio.audio`, select the installed engine and model path, and provide language and a short subject glossary. Recognized speech remains separate from the authored narration; a glossary is a recognition hint, not a replacement script.

Check the local graph and then submit an extracted audio file:

```sh
python3 scripts/comfy-video.py doctor \
  --workflow video-studio/comfy/custom_nodes/brainbuilder_stt/stt.api.json \
  --values video-studio/comfy/custom_nodes/brainbuilder_stt/stt.values.json \
  --set 'model_path=/absolute/path/to/local/whisper-base.en' \
  --source-audio /absolute/path/to/video-audio.wav

python3 scripts/comfy-video.py submit \
  --workflow video-studio/comfy/custom_nodes/brainbuilder_stt/stt.api.json \
  --values video-studio/comfy/custom_nodes/brainbuilder_stt/stt.values.json \
  --set 'model_path=/absolute/path/to/local/whisper-base.en' \
  --source-audio /absolute/path/to/video-audio.wav \
  --record artifacts/comfy/transcription.job.json \
  --wait --deadline 1200 \
  --download-dir artifacts/comfy/transcripts
```

`export` accepts the same values and `--source-audio`, computes the content-addressed binding, and performs no HTTP upload.

WAV, MP3, FLAC, M4A, Ogg and AIFF files are accepted by the upload adapter up to 128 MiB and 3600 seconds. The included recognizer additionally bounds each inference to 1800 seconds. The adapter checks the container signature and uses FFprobe to require a real audio stream with finite duration. It uploads through ComfyUI's generic `/upload/image` route, whose multipart field is named `image` even for audio; [the official server](https://github.com/Comfy-Org/ComfyUI/blob/master/server.py) writes the supplied input bytes. Native [LoadAudio](https://github.com/Comfy-Org/ComfyUI/blob/master/comfy_extras/nodes_audio.py) resolves that input reference and decodes the audio. The adapter records the original file's SHA-256 as `provenance.source_audio.sha256` alongside the returned name, subfolder and input type.

The save node returns `ui.transcripts` with JSON, plain text, WebVTT and SRT file references. The adapter downloads these through `/view`, limits each text output to 4 MiB, requires UTF-8 and the expected format, and only accepts transcript references from output storage. JSON preserves recognized text, timestamped segments, engine/model provenance and audio hash. Caption files preserve recognition timing. Resume a completed job using its original record to reuse verified downloads.

## Exported workflows and speech

In ComfyUI, enable developer options and use **Export (API)** for a workflow that already works with your local models. Canvas JSON with a `nodes` array is rejected. A workflow must contain an output node such as `SaveWEBM`, `SaveVideo`, `SaveAudio` or `SaveImage` so the adapter can retrieve its result. The local API contract follows [ComfyUI's server source](https://github.com/Comfy-Org/ComfyUI/blob/master/server.py).

Bind approved inputs either with placeholders or an explicit bindings file. The supported fields are `positive`, `negative`, `narration`, `seed`, `width`, `height`, `frames`, `fps`, `output_prefix`, `source_image`, `model`, `vae`, `text_encoder`, `steps`, `cfg`, `source_audio`, `engine`, `model_path`, `language`, `glossary`, `device` and `compute_type`. A complete placeholder such as `"{{seed}}"` becomes a number; embedded placeholders in longer strings must be text.

For an exported local speech workflow, map `narration` to its real node ID and text input. For example, if node `22` is your installed TTS node with a `text` input, a bindings file is:

```json
{
  "version": 1,
  "fields": {
    "narration": [{"node": "22", "input": "text"}]
  }
}
```

Pass that file with `--bindings path/to/tts.bindings.json` and values such as `{"narration":"Your approved chapter narration."}` with `--values`. The same `doctor`, `submit` and `resume` commands work. The binding target must already exist in the exported workflow. No TTS custom-node package or voice model is installed automatically, and no generic TTS node is assumed to exist.

Individual values can be overridden with `--set seed=42`, `--set frames=97` or `--set 'positive=A restrained abstract transition with no writing.'`.

## Resume and output provenance

Each job record stores its prompt ID, server URL, exact submitted graph, workflow hash, value bindings, source-frame/audio hashes, compatibility report, history status and downloaded file hashes. Reusing an existing record for a new submission is rejected, including concurrent attempts. If the submission response is lost, the record stays `submission_unknown`; inspect the ComfyUI queue before retrying, because the server may have accepted it.

If waiting times out or the client disconnects, the server job is left running. Resume without submitting again:

```sh
python3 scripts/comfy-video.py resume \
  --record artifacts/comfy/intro.job.json \
  --deadline 1200 --download-dir artifacts/comfy/media
```

The adapter only polls `/history/{prompt_id}` for its own job. It never clears the queue, deletes history, unloads models or sends a global interrupt. Execution errors and interrupted histories become failed records. A polling timeout is resumable and is not reported as completed.

Media references are downloaded through `/view`, including native video outputs, legacy `gifs` entries, images and saved audio. Server subfolders are flattened into collision-resistant filenames under the chosen output directory; original references remain in the record. Absolute paths, traversal, symlink targets and active HTML/script outputs are rejected. Files save atomically, with a 512 MiB limit per output. Repeated downloads reuse existing files only when their recorded hashes match.

## Verification

```sh
python3 -m unittest discover -s video-studio/tests -p test_comfy_adapter.py -v
```

The 31 adapter tests cover typed values and bindings, graph connections, required nodes/models, offline export, real local HTTP submission/polling/image/audio upload/download contracts, four transcript formats, invalid audio and binary text rejection, failures, resumability, duplicate prevention, path safety, redirects and bounded downloads. Only a validated pending upload may bypass a stale image/audio file chooser; ordinary unavailable model choices remain errors. Some agent sandboxes require approval to bind the ephemeral localhost test server. Workflow source links and the local discovery result are recorded in `video-studio/comfy/provenance.json`.
