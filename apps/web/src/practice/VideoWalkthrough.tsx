import { useEffect, useRef, useState } from "react";
import { formatVideoTimestamp, type CodingSolutionVideo } from "@brainbuilder/learning-model";

export function VideoWalkthrough({ video, active = true, playbackKey }: { video: CodingSolutionVideo; active?: boolean; playbackKey?: string }) {
  const player = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const [failed, setFailed] = useState(false);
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

  function seek(seconds: number) {
    const element = player.current;
    if (!element) return;
    element.currentTime = seconds;
    setTime(seconds);
    element.focus();
  }

  return <section className="practice-video" aria-label="Solution video walkthrough">
    <h3>Video walkthrough</h3>
    <p className="practice-video-meta">{video.language === "python" ? "Python" : "JavaScript"} · {formatVideoTimestamp(video.durationSeconds)} · narrated, with captions</p>
    <video key={video.src} ref={player} className="practice-video-player" aria-label={video.title} controls playsInline preload="metadata" poster={video.poster} tabIndex={0}
      onTimeUpdate={event => setTime(event.currentTarget.currentTime)} onError={() => setFailed(true)} onPlay={() => { if (!active) player.current?.pause(); }}>
      <source src={video.src} type="video/mp4" />
      <track kind="captions" src={video.captions} srcLang="en" label="English (narration script)" />
      {audioTranscript?.captions && <track kind="captions" src={audioTranscript.captions} srcLang={audioTranscript.language || "en"} label="English (speech recognition)" />}
      Your browser cannot play this video. Use the video link or read the transcript below.
    </video>
    {failed && <p className="practice-error" role="alert">The video could not load. Check your connection, or read the transcript below. <button className="practice-secondary" onClick={() => { setFailed(false); player.current?.load(); }}>Retry video</button></p>}
    <p className="practice-video-links"><a href={video.src}>Open video</a><a href={video.transcript} download>Download solution notes</a></p>
    <h4>Jump to a chapter</h4>
    <ol className="practice-video-chapters">{video.chapters.map(chapter => <li key={chapter.id}><button type="button" onClick={() => seek(chapter.startSeconds)} aria-current={time >= chapter.startSeconds && time < chapter.endSeconds ? "true" : undefined} aria-label={`Jump to ${chapter.title}, ${formatVideoTimestamp(chapter.startSeconds)}`}><span>{formatVideoTimestamp(chapter.startSeconds)}</span>{chapter.title}</button></li>)}</ol>
    {audioTranscript && <details key={`audio-${video.src}`} className="practice-video-transcript practice-audio-transcript"><summary>Read audio transcript</summary>
      <h4>Audio transcript</h4>
      <p>Recognized from the video’s audio.{!audioTranscript.reviewed && " Automatic recognition can contain errors, especially code names."}</p>
      <p className="practice-video-links">{audioTranscript.src && <a href={audioTranscript.src} download>Download audio transcript</a>}{audioTranscript.srt && <a href={audioTranscript.srt} download>Download SRT captions</a>}</p>
      <ol className="practice-audio-segments">{audioTranscript.segments.map(segment => <li key={segment.id}>
        <button type="button" onClick={() => seek(segment.startSeconds)} aria-current={time >= segment.startSeconds && time < segment.endSeconds ? "true" : undefined} aria-label={`Jump to audio at ${formatVideoTimestamp(segment.startSeconds)}`}><span>{formatVideoTimestamp(segment.startSeconds)}</span></button>
        <p>{segment.text}</p>
      </li>)}</ol>
    </details>}
    <details key={`script-${video.src}`} className="practice-video-transcript"><summary>Read narration script</summary>{video.chapters.map(chapter => <div key={chapter.id}><h4>{formatVideoTimestamp(chapter.startSeconds)} · {chapter.title}</h4><p>{chapter.narration}</p></div>)}</details>
  </section>;
}
