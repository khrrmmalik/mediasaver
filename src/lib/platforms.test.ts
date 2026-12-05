import { describe, expect, it } from "vitest";
import { detectPlatform } from "./platforms";

describe("detectPlatform", () => {
  it("detects YouTube hosts", () => {
    expect(detectPlatform("https://www.youtube.com/watch?v=abc")).toBe("youtube");
    expect(detectPlatform("https://m.youtube.com/watch?v=abc")).toBe("youtube");
    expect(detectPlatform("https://youtu.be/abc")).toBe("youtube");
  });

  it("detects other social platforms", () => {
    expect(detectPlatform("https://www.instagram.com/reel/abc/")).toBe("instagram");
    expect(detectPlatform("https://www.facebook.com/watch/?v=1")).toBe("facebook");
    expect(detectPlatform("https://fb.watch/abc/")).toBe("facebook");
    expect(detectPlatform("https://www.tiktok.com/@u/video/1")).toBe("tiktok");
    expect(detectPlatform("https://x.com/user/status/1")).toBe("x");
    expect(detectPlatform("https://twitter.com/user/status/1")).toBe("x");
    expect(detectPlatform("https://vimeo.com/123")).toBe("vimeo");
  });

  it("detects direct media URLs", () => {
    expect(
      detectPlatform(
        "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
      )
    ).toBe("direct");
    expect(detectPlatform("https://cdn.example.com/audio/track.mp3")).toBe("direct");
  });

  it("returns unknown for generic pages", () => {
    expect(detectPlatform("https://example.com/page")).toBe("unknown");
  });
});