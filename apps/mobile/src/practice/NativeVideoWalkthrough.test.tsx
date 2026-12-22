import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { Linking } from "react-native";
import type { CodingSolutionVideo } from "@brainbuilder/learning-model";
import { NativeVideoWalkthrough } from "./NativeVideoWalkthrough";

const palette = { ink: "#29221d", muted: "#76695f", line: "#d6c8b6", accent: "#08796f", surface: "#fffdf8", error: "#8c2f1d" };
const video: CodingSolutionVideo = { problemId: "pair-indices", title: "Pair indices", language: "javascript", src: "/videos/pair-indices/walkthrough.mp4", poster: "/videos/pair-indices/poster.jpg", captions: "/videos/pair-indices/captions.vtt", transcript: "/videos/pair-indices/transcript.md", durationSeconds: 180, sourceHash: "abc", chapters: [{ id: "contract", title: "Understand the contract", startSeconds: 0, endSeconds: 180, narration: "Return the indices of distinct elements." }] };
const videoWithAudio: CodingSolutionVideo = { ...video, audioTranscript: {
  src: "/videos/pair-indices/audio-transcript.txt", json: "/videos/pair-indices/audio-transcript.json", captions: "/videos/pair-indices/audio-captions.vtt", srt: "/videos/pair-indices/audio-captions.srt", engine: "mlx-whisper", model: "base.en", language: "en", durationSeconds: 180, sourceMediaHash: "media-hash", reviewed: false,
  segments: [{ id: 0, startSeconds: 0, endSeconds: 8, text: "Return the indexes of distinct elements." }, { id: 1, startSeconds: 60, endSeconds: 68, text: "Check the complement before storing the number." }],
} };
beforeEach(() => { jest.clearAllMocks(); jest.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true } as Response); jest.spyOn(Linking, "openURL").mockResolvedValue(undefined); });
afterEach(() => { jest.restoreAllMocks(); });

it("checks availability and hands an actual video URL to the browser", async () => {
  const app = await render(<NativeVideoWalkthrough video={video} webUrl="https://brainbuilder.example/app" palette={palette} />);
  await fireEvent.press(app.getByRole("button", { name: "Watch walkthrough" }));
  await waitFor(() => expect(Linking.openURL).toHaveBeenCalledWith("https://brainbuilder.example/videos/pair-indices/index.html"));
  expect(fetch).toHaveBeenCalledWith("https://brainbuilder.example/videos/pair-indices/index.html", expect.objectContaining({ method: "HEAD", credentials: "omit", signal: expect.any(AbortSignal) }));
});

it("keeps transcripts readable when the server is unreachable and recovers on retry", async () => {
  (fetch as jest.Mock).mockRejectedValueOnce(new TypeError("offline"));
  const app = await render(<NativeVideoWalkthrough video={video} palette={palette} />);
  await fireEvent.press(app.getByRole("button", { name: "Watch walkthrough" }));
  await waitFor(() => expect(app.getByText(/video could not open/)).toBeTruthy());
  expect(Linking.openURL).not.toHaveBeenCalled();
  await fireEvent.press(app.getByRole("button", { name: "Read narration script" }));
  expect(app.getByText("Return the indices of distinct elements.")).toBeTruthy();
  await fireEvent.press(app.getByRole("button", { name: "Watch walkthrough" }));
  await waitFor(() => expect(Linking.openURL).toHaveBeenCalledTimes(1));
  expect(app.queryByText(/video could not open/)).toBeNull();
});

it("keeps recognized audio readable offline, separate from narration, without fetching transcript files", async () => {
  const app = await render(<NativeVideoWalkthrough video={videoWithAudio} palette={palette} />);
  await fireEvent.press(app.getByRole("button", { name: "Read audio transcript" }));
  expect(app.getByText(/Automatic recognition can contain errors/)).toBeTruthy();
  expect(app.getByText("Return the indexes of distinct elements.")).toBeTruthy();
  expect(app.getByLabelText("Audio timestamp 1:00")).toBeTruthy();
  expect(fetch).not.toHaveBeenCalled(); expect(Linking.openURL).not.toHaveBeenCalled();
  await fireEvent.press(app.getByRole("button", { name: "Read narration script" }));
  expect(app.getByText("Return the indices of distinct elements.")).toBeTruthy();
});

it("opens recognized text and SRT assets against the video hosting origin", async () => {
  const app = await render(<NativeVideoWalkthrough video={videoWithAudio} webUrl="https://brainbuilder.example/api/code/" palette={palette} />);
  await fireEvent.press(app.getByRole("button", { name: "Read audio transcript" }));
  await fireEvent.press(app.getByRole("link", { name: "Download audio transcript" }));
  await waitFor(() => expect(Linking.openURL).toHaveBeenCalledWith("https://brainbuilder.example/videos/pair-indices/audio-transcript.txt"));
  expect(fetch).toHaveBeenCalledWith("https://brainbuilder.example/videos/pair-indices/audio-transcript.txt", expect.objectContaining({ method: "HEAD", credentials: "omit" }));
  await fireEvent.press(app.getByRole("link", { name: "Download SRT captions" }));
  await waitFor(() => expect(Linking.openURL).toHaveBeenCalledWith("https://brainbuilder.example/videos/pair-indices/audio-captions.srt"));
});

it("omits recognized transcript controls when a video has only an authored script", async () => {
  const app = await render(<NativeVideoWalkthrough video={video} palette={palette} />);
  expect(app.queryByRole("button", { name: "Read audio transcript" })).toBeNull();
  expect(app.queryByRole("link", { name: "Download audio transcript" })).toBeNull();
  await fireEvent.press(app.getByRole("button", { name: "Read narration script" }));
  expect(app.getByText("Return the indices of distinct elements.")).toBeTruthy();
  expect(fetch).not.toHaveBeenCalled();
});

it("does not hand off missing transcript downloads and keeps recognized words readable", async () => {
  (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 404 });
  const app = await render(<NativeVideoWalkthrough video={videoWithAudio} palette={palette} />);
  await fireEvent.press(app.getByRole("button", { name: "Read audio transcript" }));
  await fireEvent.press(app.getByRole("link", { name: "Download audio transcript" }));
  await waitFor(() => expect(app.getByRole("alert")).toBeTruthy());
  expect(Linking.openURL).not.toHaveBeenCalled();
  expect(app.getByText("Return the indexes of distinct elements.")).toBeTruthy();
  await app.rerender(<NativeVideoWalkthrough video={{ ...videoWithAudio, audioTranscript: { ...videoWithAudio.audioTranscript!, src: "", srt: "" } }} palette={palette} />);
  expect(app.queryByRole("link", { name: "Download audio transcript" })).toBeNull();
  expect(app.queryByRole("link", { name: "Download SRT captions" })).toBeNull();
});

it("clears old transcript state and aborts an asset handoff when the video changes", async () => {
  let finish!: (value: Response) => void;
  (fetch as jest.Mock).mockImplementationOnce(() => new Promise<Response>(resolve => { finish = resolve; }));
  const app = await render(<NativeVideoWalkthrough video={videoWithAudio} palette={palette} />);
  await fireEvent.press(app.getByRole("button", { name: "Read audio transcript" }));
  await fireEvent.press(app.getByRole("button", { name: "Read narration script" }));
  await fireEvent.press(app.getByRole("link", { name: "Download audio transcript" }));
  const signal = (fetch as jest.Mock).mock.calls[0][1].signal;
  await app.rerender(<NativeVideoWalkthrough video={{ ...video, src: "/videos/next/walkthrough.mp4" }} palette={palette} />);
  expect(signal.aborted).toBe(true);
  expect(app.queryByText("Return the indices of distinct elements.")).toBeNull();
  expect(app.queryByText("Return the indexes of distinct elements.")).toBeNull();
  expect(app.getByRole("button", { name: "Read narration script" })).toBeTruthy();
  await act(async () => { finish({ ok: true } as Response); });
  expect(Linking.openURL).not.toHaveBeenCalled();
  expect(app.queryByRole("alert")).toBeNull();
});

it("does not open missing media or continue a pending handoff after leaving the solution", async () => {
  (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 404 });
  const app = await render(<NativeVideoWalkthrough video={video} palette={palette} />);
  await fireEvent.press(app.getByRole("button", { name: "Watch walkthrough" }));
  await waitFor(() => expect(app.getByText(/video could not open/)).toBeTruthy());
  expect(Linking.openURL).not.toHaveBeenCalled();
  let finish!: (value: Response) => void;
  (fetch as jest.Mock).mockImplementationOnce(() => new Promise<Response>(resolve => { finish = resolve; }));
  await fireEvent.press(app.getByRole("button", { name: "Watch walkthrough" }));
  const signal = (fetch as jest.Mock).mock.calls[1][1].signal;
  await app.unmount();
  expect(signal.aborted).toBe(true);
  await act(async () => { finish({ ok: true } as Response); });
  expect(Linking.openURL).not.toHaveBeenCalled();
});
