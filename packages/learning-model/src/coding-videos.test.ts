import { describe, expect, it } from "vitest";
import { codingVideoAssetUrl, formatVideoTimestamp } from "./coding-videos";

describe("solution video helpers", () => {
  it("resolves video assets against the service origin without preserving an API path", () => {
    expect(codingVideoAssetUrl("/videos/pair-indices/walkthrough.mp4", "https://brainbuilder.example/api/code/")).toBe("https://brainbuilder.example/videos/pair-indices/walkthrough.mp4");
    expect(codingVideoAssetUrl("/videos/pair-indices/index.html", "http://127.0.0.1:5173")).toBe("http://127.0.0.1:5173/videos/pair-indices/index.html");
    expect(codingVideoAssetUrl("/videos/pair-indices/audio-transcript.txt", "https://brainbuilder.example/api/code/")).toBe("https://brainbuilder.example/videos/pair-indices/audio-transcript.txt");
    expect(codingVideoAssetUrl("/videos/pair-indices/audio-captions.srt", "https://brainbuilder.example/api/code/")).toBe("https://brainbuilder.example/videos/pair-indices/audio-captions.srt");
  });
  it("does not hand arbitrary URLs or non-HTTP schemes to the device browser", () => {
    expect(() => codingVideoAssetUrl("https://example.org/movie.mp4", "https://brainbuilder.example")).toThrow();
    expect(() => codingVideoAssetUrl("/videos/../../elsewhere", "https://brainbuilder.example")).toThrow();
    expect(() => codingVideoAssetUrl("/videos/a/index.html", "file:///private/tmp")).toThrow();
  });
  it("formats chapter timestamps consistently", () => {
    expect(formatVideoTimestamp(0)).toBe("0:00"); expect(formatVideoTimestamp(89.8)).toBe("1:29"); expect(formatVideoTimestamp(600)).toBe("10:00");
  });
});
