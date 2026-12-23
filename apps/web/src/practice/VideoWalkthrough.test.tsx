import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { codingProblems, codingVideoForProblem, type CodingSolutionVideo } from "@brainbuilder/learning-model";
import { VideoWalkthrough } from "./VideoWalkthrough";
import { PracticeWorkspace } from "./PracticeWorkspace";

vi.mock("@brainbuilder/learning-model", async importOriginal => ({ ...(await importOriginal<typeof import("@brainbuilder/learning-model")>()), codingVideoForProblem: vi.fn() }));
vi.mock("./CodeEditor", () => ({ CodeEditor: ({ value, label }: { value: string; label: string }) => <textarea aria-label={label} value={value} readOnly /> }));
const video: CodingSolutionVideo = {
  problemId: "pair-indices", title: "Pair indices: from idea to tested solution", language: "javascript", src: "/videos/pair-indices/walkthrough.mp4", poster: "/videos/pair-indices/poster.jpg", captions: "/videos/pair-indices/captions.vtt", transcript: "/videos/pair-indices/transcript.md", durationSeconds: 180, sourceHash: "abc",
  chapters: [{ id: "contract", title: "Understand the contract", startSeconds: 0, endSeconds: 60, narration: "Return the indices of distinct elements." }, { id: "trace", title: "Trace the complement map", startSeconds: 60, endSeconds: 180, narration: "Look up a complement before adding the current number." }],
};
const videoWithAudio: CodingSolutionVideo = { ...video, audioTranscript: {
  src: "/videos/pair-indices/audio-transcript.txt", json: "/videos/pair-indices/audio-transcript.json", captions: "/videos/pair-indices/audio-captions.vtt", srt: "/videos/pair-indices/audio-captions.srt", engine: "mlx-whisper", model: "base.en", language: "en", durationSeconds: 180, sourceMediaHash: "media-hash", reviewed: false,
  segments: [{ id: 0, startSeconds: 0, endSeconds: 7, text: "Return the indexes of distinct elements." }, { id: 1, startSeconds: 60, endSeconds: 67, text: "Look up the complement before storing the number." }],
} };
beforeEach(() => { localStorage.clear(); vi.mocked(codingVideoForProblem).mockReset(); vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {}); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("solution video", () => {
  it("provides captions, a readable transcript, and chapter seeking by keyboard", async () => {
    const user = userEvent.setup();
    render(<VideoWalkthrough video={video} />);
    const player = screen.getByLabelText(video.title) as HTMLVideoElement;
    expect(player).toHaveAttribute("controls"); expect(player).not.toHaveAttribute("autoplay"); expect(player).toHaveAttribute("preload", "metadata");
    expect(player.querySelector("track")).toHaveAttribute("src", video.captions);
    expect(player.querySelector("track")).toHaveAttribute("kind", "captions");
    expect(screen.getByRole("link", { name: "Download solution notes" })).toHaveAttribute("href", video.transcript);
    const chapter = screen.getByRole("button", { name: "Jump to Trace the complement map, 1:00" });
    chapter.focus(); await user.keyboard("{Enter}");
    expect(player.currentTime).toBe(60); expect(player).toHaveFocus(); expect(chapter).toHaveAttribute("aria-current", "true");
    fireEvent.click(screen.getByText("Read narration script"));
    expect(screen.getByText("Look up a complement before adding the current number.")).toBeVisible();
    expect(screen.queryByText("Read audio transcript")).toBeNull();
    expect(screen.queryByRole("link", { name: "Download audio transcript" })).toBeNull();
  });

  it("separates recognized audio from the script and seeks an audio segment by keyboard", async () => {
    const user = userEvent.setup();
    const fetch = vi.spyOn(globalThis, "fetch");
    render(<VideoWalkthrough video={videoWithAudio} />);
    const player = screen.getByLabelText(video.title) as HTMLVideoElement;
    const tracks = player.querySelectorAll("track");
    expect(tracks).toHaveLength(2);
    expect(tracks[0]).toHaveAttribute("src", video.captions);
    expect(tracks[1]).toHaveAttribute("src", videoWithAudio.audioTranscript!.captions);
    expect(tracks[1]).toHaveAttribute("label", "English (speech recognition)");
    fireEvent.click(screen.getByText("Read audio transcript"));
    expect(screen.getByText(/Automatic recognition can contain errors/)).toBeVisible();
    expect(screen.getByText("Return the indexes of distinct elements.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Download audio transcript" })).toHaveAttribute("href", videoWithAudio.audioTranscript!.src);
    expect(screen.getByRole("link", { name: "Download SRT captions" })).toHaveAttribute("href", videoWithAudio.audioTranscript!.srt);
    const timestamp = screen.getByRole("button", { name: "Jump to audio at 1:00" });
    timestamp.focus(); await user.keyboard("{Enter}");
    expect(player.currentTime).toBe(60); expect(player).toHaveFocus(); expect(timestamp).toHaveAttribute("aria-current", "true");
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Read narration script"));
    expect(screen.getByText("Return the indices of distinct elements.")).toBeVisible();
  });

  it("resets the player error, time, and transcript disclosures for a different video", () => {
    const app = render(<VideoWalkthrough video={videoWithAudio} />);
    fireEvent.click(screen.getByText("Read audio transcript"));
    fireEvent.click(screen.getByText("Read narration script"));
    fireEvent.click(screen.getByRole("button", { name: "Jump to audio at 1:00" }));
    const oldPlayer = screen.getByLabelText(video.title);
    fireEvent.error(oldPlayer);
    const nextVideo = { ...videoWithAudio, title: "Another video", src: "/videos/next/walkthrough.mp4" };
    app.rerender(<VideoWalkthrough video={nextVideo} />);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByLabelText(nextVideo.title)).not.toBe(oldPlayer);
    expect(screen.getByRole("button", { name: "Jump to Understand the contract, 0:00" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByText("Read audio transcript").closest("details")).not.toHaveAttribute("open");
    expect(screen.getByText("Read narration script").closest("details")).not.toHaveAttribute("open");
  });

  it("omits download links and the recognized caption track when those assets are absent", () => {
    render(<VideoWalkthrough video={{ ...videoWithAudio, audioTranscript: { ...videoWithAudio.audioTranscript!, src: "", srt: "", captions: "" } }} />);
    fireEvent.click(screen.getByText("Read audio transcript"));
    expect(screen.getByText("Return the indexes of distinct elements.")).toBeVisible();
    expect(screen.queryByRole("link", { name: "Download audio transcript" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Download SRT captions" })).toBeNull();
    expect(screen.getByLabelText(video.title).querySelectorAll("track")).toHaveLength(1);
  });

  it("stops playback when hidden, when the editor language changes, and on unmount", () => {
    const pause = vi.mocked(HTMLMediaElement.prototype.pause);
    const app = render(<VideoWalkthrough video={video} playbackKey="javascript" />);
    pause.mockClear();
    app.rerender(<VideoWalkthrough video={video} playbackKey="python" />);
    expect(pause).toHaveBeenCalled(); pause.mockClear();
    app.rerender(<VideoWalkthrough video={video} playbackKey="python" active={false} />);
    expect(pause).toHaveBeenCalled(); pause.mockClear();
    fireEvent.play(screen.getByLabelText(video.title));
    expect(pause).toHaveBeenCalled(); pause.mockClear();
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    expect(pause).toHaveBeenCalled(); pause.mockClear();
    app.unmount(); expect(pause).toHaveBeenCalled();
  });

  it("offers transcript recovery if media cannot load", () => {
    const load = vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    render(<VideoWalkthrough video={video} />);
    fireEvent.error(screen.getByLabelText(video.title));
    expect(screen.getByRole("alert")).toHaveTextContent("The video could not load");
    fireEvent.click(screen.getByRole("button", { name: "Retry video" }));
    expect(load).toHaveBeenCalledOnce(); expect(screen.queryByRole("alert")).toBeNull();
  });

  it("plays with the sound or with captions only, and remembers which", () => {
    const plain = { ...video, captionsInPicture: false }, app = render(<VideoWalkthrough video={plain} />), player = () => screen.getByLabelText(video.title) as HTMLVideoElement;
    expect(player().muted).toBe(false);
    fireEvent.click(screen.getByRole("radio", { name: "Captions only" }));
    expect(player().muted).toBe(true);
    app.unmount();
    render(<VideoWalkthrough video={{ ...plain, silent: { src: "/videos/pair-indices/silent.mp4" } }} />);
    expect(screen.getByRole("radio", { name: "Captions only" })).toBeChecked();
    expect(player().querySelector("source")).toHaveAttribute("src", "/videos/pair-indices/silent.mp4");
    fireEvent.click(screen.getByRole("radio", { name: "Narrated" }));
    expect(player().querySelector("source")).toHaveAttribute("src", video.src);
  });

  it("has a place of its own beside a problem, and watching doesn't solve anything", () => {
    vi.mocked(codingVideoForProblem).mockReturnValue(videoWithAudio);
    render(<PracticeWorkspace problemId={codingProblems[0].id} onNavigate={vi.fn()} />);
    expect(screen.queryByLabelText(video.title)).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: "Watch" }));
    fireEvent.ended(screen.getByLabelText(video.title));
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: "Task" }));
    expect(screen.queryByLabelText(video.title)).toBeNull();
  });

  it("shows nothing about films on a problem without one", () => {
    render(<PracticeWorkspace problemId={codingProblems[0].id} onNavigate={vi.fn()} />);
    expect(screen.queryByRole("tab", { name: "Watch" })).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: "Answer" }));
    fireEvent.click(screen.getByRole("button", { name: "Show me the answer" }));
    expect(screen.getByLabelText("The answer")).toBeVisible();
  });
});
