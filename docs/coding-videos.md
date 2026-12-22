# Solution walkthrough videos

Three original complete walkthroughs are rendered locally: `pair-indices`, `meeting-schedule`, and `weighted-distances`. They teach the exact public reference solutions, including contracts, alternatives, invariants, public-example traces, JavaScript decisions, Python comparisons, edge cases and implementation-specific complexity. They use original synthetic narration, precise code/diagram scenes and captions; no instructor footage or copied video/transcript is used.

Open an exercise, select **Solution**, and reveal its worked solution. Available videos appear above the reference text. The web player has pause/seek/speed/fullscreen controls, chapter navigation, burned captions, optional English VTT and an offline-readable transcript. Each current walkthrough also has a separate **Audio transcript** recognized from its actual recording, with segment seeking and TXT/JSON/VTT/SRT exports. Authored explanation notes stay separate from recognized speech. Playback stops when navigating, changing language or moving the browser to the background. Viewing never awards solved progress. Native opens the captioned responsive watch page; both authored notes and bundled recognized text remain readable in the app without video connectivity. Set `EXPO_PUBLIC_WEB_URL` for a separate video host; execution still uses `EXPO_PUBLIC_API_URL`.

## Local production

The renderer uses Python/Pillow, FFmpeg/ffprobe and the installed macOS `say` voice. Install Python dependencies from `video-studio/requirements.txt` in your preferred virtual environment. The authored narration uses the installed Samantha voice at 155 words per minute. This is a working offline synthetic voice, not ComfyUI narration or a cloned instructor. For Linux, supply recorded audio through a local speech workflow or adapt the speech recording step; `say` is macOS-specific.

```sh
npm run videos:prepare
npm run videos:validate
npm run videos:render
npm run build -w apps/web
```

`videos:prepare` fills the reusable prompt with public source for all 58 exercises, producing `video-studio/briefs/<id>.md`. It does not claim to have generated or reviewed 58 videos. The three reviewed JSON scripts live in `video-studio/scripts`. The reusable script + video prompt is `video-studio/prompts/walkthrough-authoring.md`. Use each brief with your preferred local/connected model, review its JSON against the exercise, validate and render it. No model API key or hidden grading data is required or sent by this pipeline.

The source SHA binds each script to the current complete public catalog; stale scripts and altered code excerpts fail validation. Exact diagrams, tables, code highlights and screen text are composed by the renderer. Generative video never supplies code, arithmetic or graph state. Intermediate speech/frame files remain in ignored `video-studio/work`; cached audio is keyed by narration, voice and speech rate. Each caption is recorded separately and timed from its measured speech file, so caption and chapter timestamps come from actual audio rather than an estimated reading rate.

Completed output is `apps/web/public/videos/<id>/`: fast-start H.264/AAC `walkthrough.mp4`, poster, VTT, full transcript, accessible standalone watch page, and production metadata. `videos:manifest` checks media availability/audio/duration/source/media hashes before publishing a small shared catalog to the web and native apps. Only actual rendered assets receive player links. Current media is roughly 4:54, 5:24 and 5:38, totaling about 16 minutes; all three MP4s total about 18 MB. Scripts remain the production source; assets may be regenerated or served from a media CDN later.

## ComfyUI extension

The local adapter and reviewed Wan2.2 text/image-to-video API templates are documented in [ComfyUI integration](comfyui-video.md). It can inspect installed nodes/models, export offline, upload a source frame or validated audio file, submit a workflow, resume its exact job and download hashed media/transcript outputs. Its default is localhost; the adapter itself does not start a server, install nodes/models, or use cloud API nodes. The separate `npm run videos:comfy:start` launcher starts the installed isolated speech server.

An isolated official ComfyUI 0.38.0 server now runs at `http://127.0.0.1:8188`. Six actual local graphs transcribed all three videos with both MLX Whisper base.en and small.en; the small.en exports are published. Follow [audio transcript production](audio-transcripts.md) for pinned setup, extraction, model selection, Comfy submission/resume/import, or standalone recognition. Model weights stay local and must already exist on disk. Actual diffusion/ComfyUI TTS inference has not been run. Workflows with custom local TTS nodes may bind `narration`; their exact node/model contract must be supplied and validated against that server.

For an optional decorative opening, generate a local clip with the adapter, then compose it with the deterministic walkthrough:

```sh
python3 scripts/build-coding-videos.py intro \
  --problem pair-indices --clip /absolute/path/to/comfy-output.webm --seconds 2
```

This keeps the narration/code intact, adds silent opening footage, shifts authored captions and chapter timestamps, records the clip hash, and rebuilds the watch page/catalog. It refuses repeat intro insertion; re-render the reviewed script to replace an intro. The three current videos contain no generated opening; their ComfyUI provenance applies to audio recognition. The separate intro-composition path is optional; regenerate recognized transcripts and review any resulting derivative before publication.

## Verification

```sh
python3 -m unittest discover -s video-studio/tests
npm test -w apps/web
npm test -w apps/mobile
npm run typecheck -w apps/web
npm run typecheck -w apps/mobile
```

Speech generation needs access to the macOS speech service; sandbox-denied speech can otherwise produce a zero-duration AIFF. The renderer explicitly detects that failure. Final MP4s are probed for playable audio/video and duration, captions and chapters derive from the same recorded segments, and the published catalog contains source/script/media hashes. Player checks cover seeking, captions, error/retry, stopping inactive media, unavailable-video exercises, native connection timeout and the rule that watching never solves an exercise.
