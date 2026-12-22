#!/usr/bin/env python3
"""Render exact, narrated coding walkthroughs locally; no cloud/model dependency."""
import argparse
import hashlib
import html
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
import textwrap

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "packages/learning-model/src/coding-public-catalog.json"
STUDIO = ROOT / "video-studio"
MEDIA = ROOT / "apps/web/public/videos"
KINDS = {"intro", "code", "trace", "tests", "complexity", "recap"}


def run(args, timeout=120):
    return subprocess.check_output([str(x) for x in args], text=True, timeout=timeout, stderr=subprocess.PIPE)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def probe(path):
    return json.loads(run(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", path]))


def duration(path):
    result = float(probe(path).get("format", {}).get("duration", 0))
    if not math.isfinite(result) or result <= 0:
        raise ValueError(f"No audio/video duration in {path}. macOS speech requires access to its speech service.")
    return result


def read_script(path):
    script = json.loads(path.read_text())
    problems = {p["id"]: p for p in json.loads(CATALOG.read_text())}
    if script.get("schemaVersion") != 1 or script.get("problemId") not in problems:
        raise ValueError(f"Unknown script version or exercise: {path}")
    if script.get("language") not in {"javascript", "python"}:
        raise ValueError("Walkthrough language must be javascript or python")
    if script.get("source", {}).get("catalogSha256") != sha(CATALOG):
        raise ValueError(f"Stale source hash: review and re-author {path} against the current public catalog")
    problem = problems[script["problemId"]]
    if script.get("title") != problem["title"] or script["source"].get("catalog") != "packages/learning-model/src/coding-public-catalog.json":
        raise ValueError("Script title and source location must match the supplied public exercise")
    words = sum(len(c.get("narration", "").split()) for c in script.get("chapters", []))
    if not 650 <= words <= 950:
        raise ValueError("Detailed walkthrough narration must contain 650–950 words")
    chapters = script.get("chapters", [])
    if not chapters or len({c.get("id") for c in chapters}) != len(chapters):
        raise ValueError("Chapter IDs must be present and unique")
    for chapter in chapters:
        if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", chapter.get("id", "")):
            raise ValueError("Chapter IDs must be safe slugs")
        if chapter.get("kind") not in KINDS or not chapter.get("title") or not chapter.get("narration", "").strip():
            raise ValueError("Every chapter needs a title, supported kind, and spoken narration")
        if len(chapter.get("bullets", [])) > 5:
            raise ValueError("Use at most five concise screen bullets per chapter")
        if any(not isinstance(line, int) or line < 1 for line in chapter.get("highlightLines", [])):
            raise ValueError("Code highlights are one-based line numbers")
        code = chapter.get("code")
        if code:
            if not any(code in reference for reference in problem["solutions"].values()):
                raise ValueError(f"Code must be an exact public reference excerpt: {chapter['id']}")
            if any(line > len(code.splitlines()) for line in chapter.get("highlightLines", [])):
                raise ValueError("Highlight exceeds the displayed excerpt")
            if chapter.get("diagram") or chapter.get("table"):
                raise ValueError("Separate code panels and visual traces into different chapters")
        diagram = chapter.get("diagram", {})
        if diagram.get("kind") == "graph":
            nodes = diagram.get("nodes", [])
            if any(e["from"] not in nodes or e["to"] not in nodes for e in diagram.get("edges", [])):
                raise ValueError("Graph edges must refer to displayed nodes")
            if any(n not in nodes for n in diagram.get("activeNodes", [])):
                raise ValueError("Graph highlight must refer to a displayed node")
        if diagram.get("kind") == "array" and any(i < 0 or i >= len(diagram.get("values", [])) for i in diagram.get("activeIndices", [])):
            raise ValueError("Array highlight must refer to a displayed index")
    return script


def caption_chunks(narration, limit=18):
    """Record each caption independently, so timestamps come from actual audio."""
    result = []
    for sentence in re.split(r"(?<=[.!?])\s+", narration.strip()):
        words = sentence.split()
        while words:
            result.append(" ".join(words[:limit]))
            words = words[limit:]
    return result


def timestamp(seconds):
    millis = round(seconds * 1000)
    hours, millis = divmod(millis, 3600000)
    minutes, millis = divmod(millis, 60000)
    secs, millis = divmod(millis, 1000)
    return f"{hours:02}:{minutes:02}:{secs:02}.{millis:03}"


def fonts():
    from PIL import ImageFont
    def load(candidates, size):
        for candidate in candidates:
            if Path(candidate).is_file():
                return ImageFont.truetype(candidate, size)
        raise RuntimeError("Install DejaVu fonts or provide macOS system fonts; no bitmap font fallback for readable media")
    sans = ["/System/Library/Fonts/Supplemental/Arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    bold = ["/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
    mono = ["/System/Library/Fonts/Menlo.ttc", "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]
    return {"title": load(bold, 32), "heading": load(bold, 25), "body": load(sans, 24), "small": load(sans, 19), "caption": load(sans, 23), "code": load(mono, 19), "label": load(bold, 20)}


def wrap_pixels(draw, text, font, width):
    lines = []
    for paragraph in str(text).splitlines() or [""]:
        line = ""
        for word in paragraph.split():
            candidate = (line + " " + word).strip()
            if line and draw.textlength(candidate, font=font) > width:
                lines.append(line)
                line = word
            else:
                line = candidate
        lines.append(line)
    return lines


def frame(script, chapter, chapter_index, caption, path):
    from PIL import Image, ImageDraw
    image = Image.new("RGB", (1280, 720), "#faf5e8")
    draw = ImageDraw.Draw(image)
    f = fonts()
    ink, teal, muted = "#202b2a", "#26756b", "#5b6864"
    draw.rectangle((0, 0, 1280, 8), fill=teal)
    draw.text((42, 30), "brainbuilder", font=f["heading"], fill=teal)
    title = script["title"]
    while draw.textlength(title, font=f["title"]) > 900:
        title = title[:-2].rstrip() + "…"
    draw.text((320, 25), title, font=f["title"], fill=ink)
    draw.text((42, 88), f"{chapter_index + 1:02}  /  {len(script['chapters']):02}     {chapter['title']}", font=f["heading"], fill=ink)
    language = "Python" if chapter.get("code", "").lstrip().startswith("def ") else script["language"].title()
    draw.text((1040, 93), language, font=f["small"], fill=muted)
    draw.line((42, 133, 1238, 133), fill="#d9d0bd", width=2)
    bullets = chapter.get("bullets", [])
    code = chapter.get("code")
    if code:
        draw.rounded_rectangle((42, 156, 843, 582), radius=15, fill="#172b2d")
        rows = []
        for line_number, line in enumerate(code.splitlines(), 1):
            # Text wrapping preserves every original character; it is not new code.
            parts = textwrap.wrap(line, 65, replace_whitespace=False, drop_whitespace=False) or [""]
            rows.extend((line_number, part, j == 0) for j, part in enumerate(parts))
        if len(rows) > 18:
            raise ValueError(f"Too much code in {chapter['id']}: {len(rows)} wrapped lines; use exact excerpts in separate chapters")
        for row, (number, text, first) in enumerate(rows):
            y = 174 + row * 21
            if number in chapter.get("highlightLines", []):
                draw.rounded_rectangle((53, y - 1, 830, y + 21), radius=3, fill="#295b56")
            draw.text((58, y), str(number) if first else "·", font=f["small"], fill="#b3c7bc")
            draw.text((97, y), text, font=f["code"], fill="#f0f0dc")
        x, y, width = 875, 167, 350
    else:
        x, y, width = 52, 170, 490
    for bullet in bullets:
        lines = wrap_pixels(draw, bullet, f["body"], width - 28)
        if y + len(lines) * 30 > 566:
            raise ValueError(f"Screen bullets overflow in {chapter['id']}; shorten them")
        draw.ellipse((x, y + 9, x + 9, y + 18), fill=teal)
        for line in lines:
            draw.text((x + 25, y), line, font=f["body"], fill=ink)
            y += 30
        y += 22
    if not code:
        draw_diagram(draw, chapter, f)
    draw.rounded_rectangle((38, 603, 1242, 687), radius=12, fill="#17332f")
    captions = wrap_pixels(draw, caption, f["caption"], 1140)
    if len(captions) > 2:
        raise ValueError("Caption is too long for two readable lines")
    for i, line in enumerate(captions):
        tw = draw.textlength(line, font=f["caption"])
        draw.text(((1280 - tw) / 2, 616 + i * 29), line, font=f["caption"], fill="#ffffff")
    draw.rectangle((42, 706, 1238, 710), fill="#e5dfd0")
    draw.rectangle((42, 706, 42 + 1196 * (chapter_index + 1) / len(script["chapters"]), 710), fill=teal)
    image.save(path)


def draw_diagram(draw, chapter, f):
    diagram = chapter.get("diagram", {})
    kind = diagram.get("kind")
    left, top, width = 610, 177, 590
    teal = "#26756b"
    if kind == "array":
        values = diagram.get("values", [])
        if not values or len(values) > 8:
            raise ValueError("Array visuals support one to eight exact values")
        box = min(100, width / len(values))
        for i, value in enumerate(values):
            x = left + i * box
            active = i in diagram.get("activeIndices", [])
            draw.text((x + 16, top + 35), f"i = {i}", font=f["small"], fill="#5b6864")
            draw.rounded_rectangle((x, top + 76, x + box - 9, top + 153), radius=10, fill=teal if active else "#e6ddc8")
            text = str(value)
            draw.text((x + (box - 9 - draw.textlength(text, font=f["heading"])) / 2, top + 96), text, font=f["heading"], fill="white" if active else "#202b2a")
    elif kind == "intervals":
        intervals = diagram.get("intervals", [])
        if len(intervals) > 7 or not intervals:
            raise ValueError("Interval visuals support one to seven intervals")
        lo = min(v[0] for v in intervals)
        hi = max(v[1] for v in intervals)
        for i, (a, b) in enumerate(intervals):
            y = top + 26 + i * 40
            x1 = left + 50 + (a - lo) / max(1, hi - lo) * 460
            x2 = left + 50 + (b - lo) / max(1, hi - lo) * 460
            active = i in diagram.get("activeIndices", [])
            draw.line((x1, y, x2, y), fill=teal if active else "#b7b5a3", width=12)
            draw.text((x1 - 10, y + 8), str(a), font=f["small"], fill="#202b2a")
            draw.text((x2 - 5, y + 8), str(b), font=f["small"], fill="#202b2a")
    elif kind == "graph":
        nodes = diagram.get("nodes", [])
        if not nodes or len(nodes) > 8:
            raise ValueError("Graph visuals support one to eight named nodes")
        center_y = top + (85 if chapter.get("table") else 155)
        radius_y = 64 if chapter.get("table") else 115
        positions = {node: (left + 285 + 180 * math.cos(2 * math.pi * i / len(nodes)), center_y + radius_y * math.sin(2 * math.pi * i / len(nodes))) for i, node in enumerate(nodes)}
        for edge in diagram.get("edges", []):
            a, b = positions[edge["from"]], positions[edge["to"]]
            draw.line((*a, *b), fill="#9aab9c", width=3)
            dx, dy = b[0] - a[0], b[1] - a[1]
            dist = math.hypot(dx, dy)
            ex, ey = b[0] - dx / dist * 27, b[1] - dy / dist * 27
            draw.polygon([(ex, ey), (ex - dx / dist * 11 - dy / dist * 6, ey - dy / dist * 11 + dx / dist * 6), (ex - dx / dist * 11 + dy / dist * 6, ey - dy / dist * 11 - dx / dist * 6)], fill="#708f80")
            mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            draw.rectangle((mid[0] - 12, mid[1] - 13, mid[0] + 19, mid[1] + 12), fill="#faf5e8")
            draw.text((mid[0] - 6, mid[1] - 13), str(edge["weight"]), font=f["small"], fill="#202b2a")
        for node, (x, y) in positions.items():
            active = node in diagram.get("activeNodes", [])
            draw.ellipse((x - 26, y - 26, x + 26, y + 26), fill=teal if active else "#e6ddc8")
            draw.text((x - draw.textlength(str(node), font=f["label"]) / 2, y - 13), str(node), font=f["label"], fill="white" if active else "#202b2a")
    if diagram.get("note"):
        for i, line in enumerate(wrap_pixels(draw, diagram["note"], f["small"], width)):
            draw.text((left, 491 + i * 24), line, font=f["small"], fill=teal)
    table = chapter.get("table")
    if table:
        table_top = 380 if kind else 190
        cols = table["columns"]
        rows = [cols] + table["rows"]
        cell_width = width / len(cols)
        if len(rows) > 7:
            raise ValueError("Use at most six rows in a state table")
        for row_index, row in enumerate(rows):
            if len(row) != len(cols):
                raise ValueError("State table columns and rows must agree")
            y = table_top + row_index * 27
            draw.rectangle((left, y, left + width, y + 26), fill="#d8e9df" if row_index == 0 else "#f0eadc")
            for col, value in enumerate(row):
                if draw.textlength(str(value), font=f["small"]) > cell_width - 12:
                    raise ValueError(f"State table cell is too wide: {value}")
                draw.text((left + col * cell_width + 6, y + 2), str(value), font=f["small"], fill="#202b2a")


def render(path, voice, rate):
    script = read_script(path)
    for command in ("say", "ffmpeg", "ffprobe"):
        if not shutil.which(command):
            raise RuntimeError(f"Missing {command}; use the documented local tools before rendering")
    work = STUDIO / "work" / script["problemId"]
    out = MEDIA / script["problemId"]
    work.mkdir(parents=True, exist_ok=True)
    out.mkdir(parents=True, exist_ok=True)
    chunks, chapters, offset = [], [], 0.0
    for ci, chapter in enumerate(script["chapters"]):
        start = offset
        spoken = caption_chunks(chapter["narration"])
        for si, caption in enumerate(spoken):
            name = f"{ci:02}-{si:03}"
            txt, audio, png = (work / (name + ext) for ext in (".txt", ".aiff", ".png"))
            txt.write_text(caption)
            cache_key = hashlib.sha256(f"{voice}|{rate}|{caption}".encode()).hexdigest()
            marker = work / (name + ".audio-sha")
            if not audio.exists() or not marker.exists() or marker.read_text() != cache_key:
                run(["say", "-v", voice, "-r", str(rate), "-f", txt, "-o", audio])
                audio_duration = duration(audio)
                marker.write_text(cache_key)
            else:
                audio_duration = duration(audio)
            # A short silence preserves natural sentence/caption transitions.
            length = audio_duration + 0.12
            frame(script, chapter, ci, caption, png)
            chunks.append({"start": offset, "end": offset + length, "caption": caption, "audio": audio, "png": png, "duration": length})
            offset += length
        chapters.append({"id": chapter["id"], "title": chapter["title"], "startSeconds": round(start, 3), "endSeconds": round(offset, 3), "narration": chapter["narration"]})
        print(f"{script['problemId']}: recorded chapter {ci + 1}/{len(script['chapters'])}", flush=True)
    audio_list = work / "audio.ffconcat"
    image_list = work / "frames.ffconcat"
    audio_list.write_text("ffconcat version 1.0\n" + "".join(f"file '{c['audio'].as_posix()}'\nduration {c['duration']:.6f}\n" for c in chunks))
    image_list.write_text("ffconcat version 1.0\n" + "".join(f"file '{c['png'].as_posix()}'\nduration {c['duration']:.6f}\n" for c in chunks) + f"file '{chunks[-1]['png'].as_posix()}'\n")
    # Audio clips include the 120ms pause explicitly rather than ffconcat's gap.
    pcm = work / "narration.wav"
    import wave
    with wave.open(str(pcm), "wb") as combined:
        combined.setnchannels(1)
        combined.setsampwidth(2)
        combined.setframerate(22050)
        for c in chunks:
            raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(c["audio"]), "-f", "s16le", "-ac", "1", "-ar", "22050", "-"], timeout=30)
            combined.writeframes(raw)
            combined.writeframes(b"\x00\x00" * round(22050 * 0.12))
    # Still scenes change with each exact trace state and caption; encode portable
    # 24fps H.264/AAC instead of asking diffusion to hallucinate code or diagrams.
    movie = out / "walkthrough.mp4"
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", image_list, "-i", pcm, "-vf", "fps=24,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "25", "-threads", "2", "-c:a", "aac", "-b:a", "96k", "-t", f"{offset:.6f}", "-movflags", "+faststart", movie], timeout=600)
    measured = duration(movie)
    if abs(measured - offset) > 0.25:
        raise RuntimeError("Rendered duration diverges from recorded chapter/caption timings")
    shutil.copyfile(chunks[0]["png"], work / "poster.png")
    from PIL import Image
    Image.open(work / "poster.png").save(out / "poster.jpg", quality=90)
    (out / "captions.vtt").write_text("WEBVTT\n\n" + "\n".join(f"{i + 1}\n{timestamp(c['start'])} --> {timestamp(c['end'])}\n{c['caption']}\n" for i, c in enumerate(chunks)))
    transcript = [f"# {script['title']}", "", f"{script['language'].title()} walkthrough. Original narration recorded locally with the installed macOS {voice} synthetic voice.", ""]
    for authored, timed in zip(script["chapters"], chapters):
        transcript += [f"## {timestamp(timed['startSeconds'])} — {authored['title']}", "", authored["narration"], "", "On-screen explanation:", *[f"- {b}" for b in authored.get("bullets", [])], ""]
        for key in ("diagram", "table"):
            if authored.get(key):
                transcript += [f"Visual state ({key}):", "```json", json.dumps(authored[key], indent=2), "```", ""]
        if authored.get("code"):
            transcript += [f"```{script['language']}", authored["code"], "```", ""]
    (out / "transcript.md").write_text("\n".join(transcript))
    metadata = {"problemId": script["problemId"], "title": script["title"], "language": script["language"], "src": f"/videos/{script['problemId']}/walkthrough.mp4", "watchUrl": f"/videos/{script['problemId']}/index.html", "poster": f"/videos/{script['problemId']}/poster.jpg", "captions": f"/videos/{script['problemId']}/captions.vtt", "transcript": f"/videos/{script['problemId']}/transcript.md", "durationSeconds": round(measured, 3), "chapters": chapters, "sourceHash": script["source"]["catalogSha256"], "scriptHash": sha(path), "mediaHash": sha(movie), "production": {"renderer": "Pillow + FFmpeg", "narration": f"macOS {voice} synthetic speech", "speechRate": rate, "comfyUsed": False}}
    (out / "metadata.json").write_text(json.dumps(metadata, indent=2) + "\n")
    write_watch_page(out, metadata)
    print(f"Rendered {movie}: {measured:.1f}s, {movie.stat().st_size:,} bytes", flush=True)


def write_watch_page(out, metadata):
    title = html.escape(metadata["title"])
    buttons = "\n".join(f'<button type="button" data-seek="{c["startSeconds"]}">{timestamp(c["startSeconds"])} · {html.escape(c["title"])}</button>' for c in metadata["chapters"])
    transcript = "\n".join(f'<section><h3>{html.escape(c["title"])}</h3><p>{html.escape(c["narration"])}</p></section>' for c in metadata["chapters"])
    audio = metadata.get("audioTranscript")
    audio_track, audio_section = "", ""
    if audio:
        audio_track = '<track kind="captions" src="audio-captions.vtt" srclang="en" label="English (speech recognition)">'
        cues = "\n".join(f'<li><button class="audio-cue" type="button" data-seek="{segment["startSeconds"]}"><span>{timestamp(segment["startSeconds"])}</span><span>{html.escape(segment["text"])}</span></button></li>' for segment in audio["segments"])
        audio_section = f'<h2>Audio transcript</h2><p>Recognized from this video’s audio by a local speech model. Automatic recognition may contain errors; use the solution notes for exact code.</p><p><a href="audio-transcript.txt" download>Download audio transcript</a> · <a href="audio-captions.srt" download>Download SRT captions</a> · <a href="audio-captions.vtt" download>Download VTT captions</a></p><details><summary>Read audio transcript · click a timestamp to seek</summary><ol class="audio-transcript">{cues}</ol></details>'
    page = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} — Brainbuilder</title>
<style>body{{margin:0;background:#faf5e8;color:#202b2a;font:17px/1.6 system-ui,sans-serif}}main{{max-width:1100px;margin:auto;padding:24px}}a{{color:#26756b}}video{{width:100%;background:#17332f;border-radius:12px}}button{{font:inherit;text-align:left;min-height:48px;border:1px solid #c4ccb9;border-radius:8px;padding:10px 14px;background:#fffdf4;color:#17332f;cursor:pointer}}button:focus-visible,a:focus-visible,summary:focus-visible{{outline:3px solid #26756b;outline-offset:3px}}nav{{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))}}h1{{font-size:clamp(26px,5vw,40px)}}section{{margin-bottom:28px}}summary{{cursor:pointer;min-height:48px;display:flex;align-items:center;color:#26756b;font-weight:600}}.audio-transcript{{list-style:none;padding:0;display:grid;gap:8px}}.audio-cue{{width:100%;display:grid;grid-template-columns:115px 1fr;gap:12px;overflow-wrap:anywhere}}@media(max-width:500px){{main{{padding:16px}}.audio-cue{{grid-template-columns:1fr;gap:2px}}}}</style></head>
<body><main><a href="/practice/{metadata['problemId']}">← Back to exercise</a><h1>{title}</h1>
<p>JavaScript walkthrough with Python comparison. Original synthetic narration, exact diagrams and captions. Watching does not mark the exercise solved.</p>
<video id="walkthrough" controls playsinline preload="metadata" poster="poster.jpg"><source src="walkthrough.mp4" type="video/mp4"><track kind="captions" src="captions.vtt" srclang="en" label="English (narration script)">{audio_track}<p>Video unavailable. Read the transcript below.</p></video>
<h2>Chapters</h2><nav aria-label="Walkthrough chapters">{buttons}</nav>
{audio_section}
<h2>Solution notes</h2><p><a href="transcript.md">Download authored narration, exact code and visual states</a></p><details><summary>Read narration script</summary>{transcript}</details>
</main><script>const video=document.getElementById('walkthrough');document.querySelectorAll('[data-seek]').forEach(button=>button.addEventListener('click',()=>{{video.currentTime=Number(button.dataset.seek);video.focus();}}));document.addEventListener('visibilitychange',()=>{{if(document.hidden)video.pause();}});</script></body></html>'''
    (out / "index.html").write_text(page)


def manifest():
    videos = []
    for metadata_path in sorted(MEDIA.glob("*/metadata.json")):
        item = json.loads(metadata_path.read_text())
        for field in ("src", "poster", "captions", "transcript", "watchUrl"):
            local = ROOT / "apps/web/public" / item[field].lstrip("/")
            if not local.is_file():
                raise ValueError(f"Missing published asset: {local}")
        info = probe(metadata_path.parent / "walkthrough.mp4")
        if not any(s["codec_type"] == "audio" for s in info["streams"]):
            raise ValueError("Walkthrough must contain recorded audio")
        if item["sourceHash"] != sha(CATALOG) or item["mediaHash"] != sha(metadata_path.parent / "walkthrough.mp4"):
            raise ValueError("Stale source or altered video; re-review and render")
        audio = item.get("audioTranscript")
        if audio:
            if audio.get("sourceMediaHash") != item["mediaHash"]:
                raise ValueError("Stale audio transcript; recognize the current video audio again")
            for field in ("src", "json", "captions", "srt"):
                path = audio.get(field, "")
                if not path.startswith(f"/videos/{item['problemId']}/") or ".." in path:
                    raise ValueError("Audio transcript asset escapes its video folder")
                if not (ROOT / "apps/web/public" / path.lstrip("/")).is_file():
                    raise ValueError(f"Missing audio transcript asset: {path}")
            record = json.loads((ROOT / "apps/web/public" / audio["json"].lstrip("/")).read_text())
            if record.get("sourceMediaHash") != item["mediaHash"] or record.get("segments") != audio["segments"]:
                raise ValueError("Published transcript differs from the playable video/catalog")
        videos.append(item)
    result = json.dumps({"schemaVersion": 1, "videos": videos}, indent=2) + "\n"
    (MEDIA / "manifest.json").write_text(result)
    (ROOT / "packages/learning-model/src/coding-video-catalog.json").write_text(result)
    print(f"Published metadata for {len(videos)} playable walkthroughs")


def prepare(ids):
    prompt_path = STUDIO / "prompts/walkthrough-authoring.md"
    prompt = prompt_path.read_text()
    out = STUDIO / "briefs"
    out.mkdir(parents=True, exist_ok=True)
    catalog = json.loads(CATALOG.read_text())
    if ids - {p["id"] for p in catalog}:
        raise ValueError("Unknown exercise IDs requested")
    for problem in catalog:
        if ids and problem["id"] not in ids:
            continue
        # Only supplied public examples/tests may enter a production brief.
        if any(t.get("hidden") for t in problem["tests"]):
            raise ValueError("Private grading data must never enter video generation")
        payload = {"catalogSha256": sha(CATALOG), "problem": problem}
        filled = prompt
        for key, value in {"[EXACT_PROBLEM_ID]": problem["id"], "[WHOLE_FILE_SHA256]": sha(CATALOG), "[AUDIENCE_AND_PREREQUISITES]": "A learner who can read loops and functions; explain required data structures and invariants", "[PUBLIC_EXERCISE_JSON]": json.dumps(problem, ensure_ascii=False), "[REPORT_OR_NONE]": "None; do not claim test execution"}.items():
            filled = filled.replace(key, value)
        (out / (problem["id"] + ".md")).write_text(filled)
    print(f"Prepared public-only authoring briefs in {out}")


def compose_intro(problem_id, clip, seconds):
    """Optional local Comfy output becomes a short decorative bumper only."""
    out = MEDIA / problem_id
    metadata_path = out / "metadata.json"
    metadata = json.loads(metadata_path.read_text())
    if metadata["problemId"] != problem_id or not 1 <= seconds <= 8:
        raise ValueError("Intro duration must be 1–8 seconds for an existing rendered exercise")
    if metadata.get("production", {}).get("intro"):
        raise ValueError("This video already has an intro. Re-render the reviewed script before replacing it.")
    if not any(s["codec_type"] == "video" for s in probe(clip)["streams"]) or duration(clip) < seconds:
        raise ValueError("Intro must be a local video at least as long as the requested bumper")
    work = STUDIO / "work" / problem_id
    work.mkdir(parents=True, exist_ok=True)
    composed = work / "with-intro.mp4"
    filters = f"[0:v]trim=duration={seconds},scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,fps=24,format=yuv420p,setpts=PTS-STARTPTS[intro];[1:v]setpts=PTS-STARTPTS[body];[2:a]atrim=duration={seconds},asetpts=PTS-STARTPTS[silence];[1:a]asetpts=PTS-STARTPTS[narration];[intro][silence][body][narration]concat=n=2:v=1:a=1[v][a]"
    run(["ffmpeg", "-y", "-v", "error", "-i", clip, "-i", out / "walkthrough.mp4", "-f", "lavfi", "-i", "anullsrc=r=22050:cl=mono", "-filter_complex", filters, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "25", "-threads", "2", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", composed], timeout=600)
    measured = duration(composed)
    if abs(measured - metadata["durationSeconds"] - seconds) > .3:
        raise ValueError("Composed bumper duration diverges from the original narration")
    shifted = []
    for line in (out / "captions.vtt").read_text().splitlines():
        if " --> " in line:
            parts = line.split(" --> ")
            def shifted_time(value):
                h, m, s = value.split(":")
                return timestamp(int(h) * 3600 + int(m) * 60 + float(s) + seconds)
            line = " --> ".join(shifted_time(p) for p in parts)
        shifted.append(line)
    for chapter in metadata["chapters"]:
        chapter["startSeconds"] = round(chapter["startSeconds"] + seconds, 3)
        chapter["endSeconds"] = round(chapter["endSeconds"] + seconds, 3)
    metadata["durationSeconds"] = measured
    metadata["production"]["intro"] = {"localClipSha256": sha(clip), "seconds": seconds, "role": "Decorative opening only; no algorithm evidence"}
    # The CLI accepts any local clip; provenance must distinguish ComfyUI output
    # from an authored/test clip rather than guessing its generation source.
    metadata["mediaHash"] = sha(composed)
    # Inserting footage changes the recognized audio timeline. Do not retain
    # automatic transcripts bound to the earlier MP4 or merely guess offsets.
    metadata.pop("audioTranscript", None)
    metadata["production"].pop("transcription", None)
    for filename in ("audio-transcript.json", "audio-transcript.txt", "audio-captions.vtt", "audio-captions.srt"):
        (out / filename).unlink(missing_ok=True)
    shutil.copyfile(composed, out / "walkthrough.mp4")
    (out / "captions.vtt").write_text("\n".join(shifted) + "\n")
    (out / "transcript.md").write_text(f"Opening: {seconds:g} seconds of decorative footage. Add {seconds:g} seconds to the chapter timestamps below.\n\n" + (out / "transcript.md").read_text())
    metadata_path.write_text(json.dumps(metadata, indent=2) + "\n")
    write_watch_page(out, metadata)
    manifest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    render_args = sub.add_parser("render")
    render_args.add_argument("scripts", type=Path, nargs="+")
    render_args.add_argument("--voice", default="Samantha")
    render_args.add_argument("--rate", type=int, default=155)
    prepare_args = sub.add_parser("prepare")
    prepare_args.add_argument("--problem", action="append", default=[])
    sub.add_parser("manifest")
    intro_args = sub.add_parser("intro")
    intro_args.add_argument("--problem", required=True)
    intro_args.add_argument("--clip", type=Path, required=True)
    intro_args.add_argument("--seconds", type=float, default=2)
    validate_args = sub.add_parser("validate")
    validate_args.add_argument("scripts", type=Path, nargs="+")
    args = parser.parse_args()
    if args.command == "render":
        for path in args.scripts:
            render(path, args.voice, args.rate)
        manifest()
    elif args.command == "prepare":
        prepare(set(args.problem))
    elif args.command == "manifest":
        manifest()
    elif args.command == "intro":
        if args.problem not in {p["id"] for p in json.loads(CATALOG.read_text())}:
            raise ValueError("Unknown exercise")
        compose_intro(args.problem, args.clip, args.seconds)
    else:
        for path in args.scripts:
            script = read_script(path)
            for ci, chapter in enumerate(script["chapters"]):
                preview = STUDIO / "work" / script["problemId"] / f"review-{ci:02}.png"
                preview.parent.mkdir(parents=True, exist_ok=True)
                frame(script, chapter, ci, caption_chunks(chapter["narration"])[0], preview)
            print(f"Validated source/schema/readable frames: {path}")


if __name__ == "__main__":
    main()
