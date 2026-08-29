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
