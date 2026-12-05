import { describe, expect, it } from "vitest";
import { validateMediaUrl } from "./validators";

describe("validateMediaUrl", () => {
  it("accepts valid public https URLs", () => {
    const result = validateMediaUrl("https://example.com/file.mp4");
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe("https://example.com/file.mp4");
  });

  it("rejects javascript and data URLs", () => {
    expect(validateMediaUrl("javascript:alert(1)").valid).toBe(false);
    expect(validateMediaUrl("data:text/html,hi").valid).toBe(false);
  });

  it("rejects localhost and private IPs", () => {
    expect(validateMediaUrl("http://localhost/file.mp4").valid).toBe(false);
    expect(validateMediaUrl("http://127.0.0.1/file.mp4").valid).toBe(false);
    expect(validateMediaUrl("http://192.168.1.1/video.mp4").valid).toBe(false);
    expect(validateMediaUrl("http://10.0.0.5/video.mp4").valid).toBe(false);
    expect(validateMediaUrl("http://[::1]/video.mp4").valid).toBe(false);
  });

  it("rejects credentials in URL", () => {
    expect(validateMediaUrl("https://user:pass@example.com/a.mp4").valid).toBe(false);
  });
});