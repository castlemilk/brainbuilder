# Brainbuilder

Brainbuilder is a local-first learning workspace with a Vite web app, an Expo app, and a small Go API.

## Local development

Install prerequisites: Node.js, Go, Python 3, and [Task](https://taskfile.dev/).

```sh
task install
task dev
```

Open `http://127.0.0.1:5173`. The API runs at `http://127.0.0.1:8080`.

Use `task dev:mobile` for the Expo app. Run `task` to see all build, test, typecheck, and E2E commands.

## Coding practice

Open Coding practice from Home or Play for the original JavaScript and Python exercise library. See [the practice guide](docs/coding-practice.md) for editor controls, curriculum authoring, local Docker execution, and runner configuration.

Three narrated solution videos include exact code, diagrams, captions and chapter controls. See [local video production](docs/coding-videos.md) for the reusable authoring prompt and [ComfyUI integration](docs/comfyui-video.md) for local workflow generation.

Audio-derived transcripts add timed recognition, seeking and TXT/JSON/VTT/SRT exports on web and native. See [local speech-to-text production](docs/audio-transcripts.md) for the verified ComfyUI/MLX workflow, efficient model choices and reproducible setup.

## Design system

See [the canonical visual rules](DESIGN.md) and [component guide](docs/design-system/README.md) for shared tokens, web/native APIs, workshops and contribution rules.
