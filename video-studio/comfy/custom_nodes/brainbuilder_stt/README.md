Brainbuilder speech-to-text nodes recognize an actual recording with a model that is already installed locally. The authored lesson script is never supplied as recognition input.

Install this directory under ComfyUI's `custom_nodes/brainbuilder_stt` and install one backend in ComfyUI's Python environment:

```sh
python -m pip install -r custom_nodes/brainbuilder_stt/requirements-mlx.txt
# Apple Silicon macOS: MLX Whisper uses Metal internally.

python -m pip install -r custom_nodes/brainbuilder_stt/requirements-faster-whisper.txt
# CPU: device=cpu, compute_type=int8.
# NVIDIA CUDA: device=cuda, compute_type=int8_float16 or float16.
```

FFmpeg and FFprobe must be on PATH. CUDA inference additionally needs the compatible cuBLAS and cuDNN libraries documented by [faster-whisper](https://github.com/SYSTRAN/faster-whisper). Model weights are installed separately: these nodes never download weights or tokenizers. Use the appropriate locally converted model directory, containing `config.json` plus `weights.safetensors`/`weights.npz` for MLX or `model.bin` plus `tokenizer.json` for faster-whisper. Optional `model-provenance.json` records `{ "name": "organization/model", "revision": "pinned commit" }`.

Restart ComfyUI, then connect **Load Audio → Brainbuilder Transcribe Audio Locally → Brainbuilder Save Audio Transcript**. `stt.api.json` is an API graph for the project's Comfy adapter; the values file contains placeholders to replace with the local audio/model paths. Supply short terminology only in `glossary`, such as “JavaScript, Dijkstra, adjacency list.” Audio is limited to 30 minutes, with a single native AUDIO batch. MLX's active model and the faster-whisper model are cached with serialized access.

The output node writes four unique files under ComfyUI's output directory: JSON with timed segments and engine/model/audio provenance, recognized plain text, WebVTT, and SubRip. It returns `ui.transcripts` metadata for Comfy's `/view` download endpoint. It preserves recognized words; technical terminology may require editorial review. Existing files are never overwritten. Empty or effectively silent audio produces an empty transcript instead of sending silence to Whisper.

`transcription.py` also provides `transcribe_audio()`, `validate_transcript()`, and `transcript_formats()` without importing ComfyUI or PyTorch. Direct file inference hashes the original supplied audio/video. Native Comfy AUDIO inference hashes the PCM WAV made from the graph's waveform, since native AUDIO does not retain the uploaded filename; the adapter's upload provenance identifies the original recording separately.

Backend references: [Apple MLX Whisper](https://github.com/ml-explore/mlx-examples/tree/main/whisper), [faster-whisper](https://github.com/SYSTRAN/faster-whisper), and [ComfyUI native audio nodes](https://github.com/Comfy-Org/ComfyUI/blob/master/comfy_extras/nodes_audio.py).
