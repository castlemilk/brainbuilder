#!/usr/bin/env python3
"""Launch the isolated, installed local ComfyUI speech-to-text environment."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8188)
    args = parser.parse_args()
    if not 1024 <= args.port <= 65535:
        parser.error("Use a local port between 1024 and 65535")
    work = ROOT / "video-studio/work"
    installation = work / "comfyui-install.json"
    if not installation.is_file():
        parser.error("Install the isolated ComfyUI environment first; see docs/audio-transcripts.md")
    metadata = json.loads(installation.read_text())
    revision = metadata.get("revision", "")
    if metadata.get("repository") != "https://github.com/Comfy-Org/ComfyUI" or not re.fullmatch(r"[a-f0-9]{40}", revision):
        parser.error("Expected a pinned official ComfyUI installation record")
    comfy = work / "comfyui-source" / ("ComfyUI-" + revision)
    python = work / "stt-venv/bin/python"
    if not (comfy / "main.py").is_file() or not python.is_file():
        parser.error("Local server/environment is missing; follow docs/audio-transcripts.md")
    link = comfy / "custom_nodes/brainbuilder_stt"
    source = ROOT / "video-studio/comfy/custom_nodes/brainbuilder_stt"
    if link.is_symlink() and link.resolve() != source.resolve():
        link.unlink()
    if not link.exists():
        link.symlink_to(source, target_is_directory=True)
    if link.resolve() != source.resolve():
        parser.error("The installed speech node differs from this project; review its installation")
    env = {**os.environ, "HF_HUB_OFFLINE": "1", "HF_HUB_DISABLE_TELEMETRY": "1", "HF_HOME": str(work / "hf-cache")}
    # Comfy hosts the graph on CPU; the MLX node independently uses Apple Metal.
    command = [str(python), str(comfy / "main.py"), "--listen", "127.0.0.1", "--port", str(args.port), "--cpu", "--offline", "--disable-auto-launch", "--disable-all-custom-nodes", "--whitelist-custom-nodes", "brainbuilder_stt", "--max-upload-size", "128"]
    print(f"Local ComfyUI STT: http://127.0.0.1:{args.port}", flush=True)
    raise SystemExit(subprocess.call(command, env=env, cwd=ROOT))


if __name__ == "__main__":
    main()
