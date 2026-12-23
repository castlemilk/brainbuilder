import { plainProblems } from "./coding-plain";
import catalog from "./coding-video-catalog.json";
import type { CodingLanguage } from "./coding";

export type CodingVideoChapter = {
  id: string;
  title: string;
  startSeconds: number;
  endSeconds: number;
  narration: string;
};

export type CodingAudioTranscriptSegment = {
  id: number;
  startSeconds: number;
  endSeconds: number;
  text: string;
};

/** Recognized from the published video's audio, independently of the narration script. */
export type CodingAudioTranscript = {
  src: string;
  json: string;
  captions: string;
  srt: string;
  engine: string;
  model: string;
  language: string;
  durationSeconds: number;
  sourceMediaHash: string;
  reviewed: boolean;
  segments: CodingAudioTranscriptSegment[];
};

export type CodingSolutionVideo = {
  problemId: string;
  title: string;
  language: CodingLanguage;
  src: string;
  watchUrl?: string;
  poster: string;
  /** A picture for the player before it starts, in the app's own style. */
  cover?: string;
  captions: string;
  transcript: string;
  durationSeconds: number;
  chapters: CodingVideoChapter[];
  sourceHash: string;
  audioTranscript?: CodingAudioTranscript;
  /** A cut made to be watched without sound. Without one, the narrated film is played with the sound off. */
  silent?: { src: string };
  /** The words are drawn into the film itself, so a caption track on top would say everything twice. */
  captionsInPicture?: boolean;
};

/** Only rendered, published videos belong in this generated catalog. */
export const codingSolutionVideos: CodingSolutionVideo[] = (catalog.videos as CodingSolutionVideo[]).map((video) => ({ captionsInPicture: true, ...video, title: plainProblems[video.problemId]?.title ?? video.title, cover: `/images/film-covers/${video.problemId}.webp` }));

export function codingVideoForProblem(problemId: string, language?: CodingLanguage): CodingSolutionVideo | undefined {
  return codingSolutionVideos.find(video => video.problemId === problemId && (!language || video.language === language));
}

export function formatVideoTimestamp(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function codingVideoAssetUrl(path: string, baseUrl: string): string {
  const base = new URL(baseUrl);
  if (!["https:", "http:"].includes(base.protocol) || !path.startsWith("/videos/") || path.includes("..")) throw new Error("Video hosting is not configured.");
  return new URL(path, base.origin).toString();
}
