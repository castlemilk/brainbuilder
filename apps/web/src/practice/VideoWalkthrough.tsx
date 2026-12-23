import { siteFile } from "../lib/outside";
import { Captions, Volume2 } from "../design/icons/glyphs";
import { useEffect, useRef, useState } from "react";
import "../stepper/stepper.css";
import { formatVideoTimestamp, type CodingSolutionVideo } from "@brainbuilder/learning-model";

const soundKey = "brainbuilder.watch-with";
type Sound = "narrated" | "captions";
const keptSound = (): Sound => { try { return localStorage.getItem(soundKey) === "captions" ? "captions" : "narrated"; } catch { return "narrated"; } };
/**
 * One film, two ways to watch it. A video can bring its own silent cut in `silent`. When it hasn't got one, captions
 * only is the same film with the sound off, and captions put up unless they're already part of the picture.
 */
export function VideoWalkthrough({ video, active = true, playbackKey }: { video: CodingSolutionVideo; active?: boolean; playbackKey?: string }) {
  const player = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const [failed, setFailed] = useState(false), [sound, setSound] = useState<Sound>(keptSound);
  const audioTranscript = video.audioTranscript;

  useEffect(() => { setTime(0); setFailed(false); }, [video.src]);
  useEffect(() => {
    const element = player.current;
    element?.pause();
    return () => { element?.pause(); };
  }, [active, playbackKey, video.src]);
  useEffect(() => {
    function stopInBackground() { if (document.hidden) player.current?.pause(); }
    document.addEventListener("visibilitychange", stopInBackground);
    return () => document.removeEventListener("visibilitychange", stopInBackground);
  }, []);

  const quiet = sound === "captions", src = quiet && video.silent ? video.silent.src : video.src;
  useEffect(() => {
    const element = player.current;
    if (!element) return;
    element.muted = quiet;
    const track = element.textTracks?.[0];
    if (track) track.mode = quiet && !video.captionsInPicture ? "showing" : "disabled";
  }, [quiet, src, video.captionsInPicture]);
  function choose(next: Sound) {
    const at = player.current?.currentTime ?? 0;
    setSound(next); setTime(at);
    try { localStorage.setItem(soundKey, next); } catch { /* It still works for this visit. */ }
    // A silent cut is a different file, so pick up where the other one was.
    if (video.silent) requestAnimationFrame(() => { if (player.current) player.current.currentTime = at; });
  }

  function seek(seconds: number) {
    const element = player.current;
    if (!element) return;
    element.currentTime = seconds;
    setTime(seconds);
    element.focus();
  }

  return <section className="practice-video" aria-label="Video">
    <h3>{video.title}</h3>
    <div className="practice-video-top"><p className="practice-video-meta">{formatVideoTimestamp(video.durationSeconds)}, in {video.language === "python" ? "Python" : "JavaScript"}. It shows the whole answer.</p>
      <fieldset className="st-speed"><legend className="sr-only">Watch it with</legend>{([["narrated", "Narrated", Volume2], ["captions", "Captions only", Captions]] as const).map(([id, label, Icon]) => <label key={id}><input type="radio" name={`sound-${video.problemId}`} checked={sound === id} onChange={() => choose(id)} /><span><Icon size={18} aria-hidden="true" />{label}</span></label>)}</fieldset></div>
    <video key={src} ref={player} className="practice-video-player" aria-label={video.title} controls playsInline preload="metadata" poster={siteFile(video.cover ?? video.poster)} tabIndex={0}
      onTimeUpdate={event => setTime(event.currentTarget.currentTime)} onError={() => setFailed(true)} onPlay={() => { if (!active) player.current?.pause(); }}>
      <source src={siteFile(src)} type="video/mp4" />
      <track kind="captions" src={siteFile(video.captions)} srcLang="en" label="English (narration script)" />
      {audioTranscript?.captions && <track kind="captions" src={siteFile(audioTranscript.captions)} srcLang={audioTranscript.language || "en"} label="English (speech recognition)" />}
      This can’t play here. Open it on its own, or read what it says below.
    </video>
    {failed && <p className="practice-error" role="alert">The film didn’t load. Check your connection, or read what it says below. <button className="practice-secondary" onClick={() => { setFailed(false); player.current?.load(); }}>Try again</button></p>}
    <p className="practice-video-links"><a href={siteFile(video.src)}>Open it on its own</a><a href={siteFile(video.transcript)} download>Download the notes</a></p>
    <h4>Jump to a part</h4>
    <ol className="practice-video-chapters">{video.chapters.map(chapter => <li key={chapter.id}><button type="button" onClick={() => seek(chapter.startSeconds)} aria-current={time >= chapter.startSeconds && time < chapter.endSeconds ? "true" : undefined} aria-label={`Jump to ${chapter.title}, ${formatVideoTimestamp(chapter.startSeconds)}`}><span>{formatVideoTimestamp(chapter.startSeconds)}</span>{chapter.title}</button></li>)}</ol>
    {audioTranscript && <details key={`audio-${video.src}`} className="practice-video-transcript practice-audio-transcript"><summary>Read what’s said</summary>
      <p>A computer wrote this down from the sound.{!audioTranscript.reviewed && " It may have some words wrong, names in the code most of all."}</p>
      <p className="practice-video-links">{audioTranscript.src && <a href={siteFile(audioTranscript.src)} download>Download it</a>}{audioTranscript.srt && <a href={siteFile(audioTranscript.srt)} download>Download the captions</a>}</p>
      <ol className="practice-audio-segments">{audioTranscript.segments.map(segment => <li key={segment.id}>
        <button type="button" onClick={() => seek(segment.startSeconds)} aria-current={time >= segment.startSeconds && time < segment.endSeconds ? "true" : undefined} aria-label={`Jump to audio at ${formatVideoTimestamp(segment.startSeconds)}`}><span>{formatVideoTimestamp(segment.startSeconds)}</span></button>
        <p>{segment.text}</p>
      </li>)}</ol>
    </details>}
    <details key={`script-${video.src}`} className="practice-video-transcript"><summary>Read the script</summary>{video.chapters.map(chapter => <div key={chapter.id}><h4>{formatVideoTimestamp(chapter.startSeconds)} · {chapter.title}</h4><p>{chapter.narration}</p></div>)}</details>
  </section>;
}
