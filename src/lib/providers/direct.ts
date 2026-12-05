import { filenameFromUrl, downloadFile } from "../download";
import type { MediaMetadata, MediaResult } from "../types";
import { detectPlatform } from "../platforms";
import type { MediaProvider } from "./types";

const VIDEO_EXTS = new Set(["mp4", "webm", "mov", "m4v", "mkv"]);
const AUDIO_EXTS = new Set(["m4a", "mp3", "ogg", "wav", "aac", "flac"]);

function extensionFromPath(url: string): string | null {
  try {
    const segment = new URL(url).pathname.split("/").pop() ?? "";
    const ext = segment.split(".").pop()?.toLowerCase();
    return ext && ext.length <= 5 ? ext : null;
  } catch {
    return null;
  }
}

function guessMime(ext: string | null): string | undefined {
  if (!ext) return undefined;
  if (VIDEO_EXTS.has(ext)) {
    if (ext === "webm") return "video/webm";
    if (ext === "mov") return "video/quicktime";
    return `video/${ext === "mkv" ? "x-matroska" : ext}`;
  }
  if (AUDIO_EXTS.has(ext)) {
    if (ext === "mp3") return "audio/mpeg";
    if (ext === "m4a") return "audio/mp4";
    return `audio/${ext}`;
  }
  return undefined;
}

async function probeVideoMetadata(
  url: string
): Promise<{ durationSeconds?: number; thumbnailUrl?: string }> {
  return new Promise((resolve) => {
    const isVideo = VIDEO_EXTS.has(extensionFromPath(url) ?? "");
    if (!isVideo) {
      resolve({});
      return;
    }
    const video = document.createElement("video");
    video.preload = "metadata";
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.playsInline = true;

    const cleanup = () => {
      video.removeAttribute("src");
      video.load();
    };

    const timer = window.setTimeout(() => {
      cleanup();
      resolve({});
    }, 12000);

    video.onloadedmetadata = () => {
      window.clearTimeout(timer);
      const durationSeconds =
        Number.isFinite(video.duration) && video.duration > 0
          ? Math.round(video.duration)
          : undefined;
      let thumbnailUrl: string | undefined;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = Math.min(video.videoWidth || 320, 640);
        canvas.height = Math.min(video.videoHeight || 180, 360);
        const ctx = canvas.getContext("2d");
        if (ctx && video.videoWidth > 0) {
          video.currentTime = Math.min(1, video.duration / 4 || 0);
          video.onseeked = () => {
            try {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              thumbnailUrl = canvas.toDataURL("image/jpeg", 0.82);
            } catch {
              /* CORS taint */
            }
            cleanup();
            resolve({ durationSeconds, thumbnailUrl });
          };
          return;
        }
      } catch {
        /* ignore */
      }
      cleanup();
      resolve({ durationSeconds });
    };

    video.onerror = () => {
      window.clearTimeout(timer);
      cleanup();
      resolve({});
    };

    video.src = url;
  });
}

async function headProbe(url: string): Promise<{
  size?: number;
  mime?: string;
  corsOk: boolean;
}> {
  try {
    const response = await fetch(url, { method: "HEAD", mode: "cors" });
    if (!response.ok) {
      return { corsOk: false };
    }
    const len = response.headers.get("Content-Length");
    const mime = response.headers.get("Content-Type") ?? undefined;
    return {
      corsOk: true,
      mime: mime?.split(";")[0]?.trim(),
      size: len ? Number(len) : undefined,
    };
  } catch {
    return { corsOk: false };
  }
}

export const directProvider: MediaProvider = {
  id: "direct",

  supports(url: string): boolean {
    return detectPlatform(url) === "direct";
  },

  async process(url: string): Promise<MediaResult> {
    const ext = extensionFromPath(url);
    const filename = filenameFromUrl(url, ext ? `media.${ext}` : "media.bin");
    const guessedMime = guessMime(ext);

    const head = await headProbe(url);
    if (!head.corsOk) {
      return {
        ok: false,
        code: "cors_blocked",
        platform: "direct",
        message:
          "This server does not allow browser access (CORS). MediaSaver cannot download or read metadata from here without a server you control. Open the file in a new tab and save it using your browser if the host permits.",
      };
    }

    const videoProbe = await probeVideoMetadata(url);

    const metadata: MediaMetadata = {
      title: filename,
      platform: "direct",
      sourceUrl: url,
      filename,
      mimeType: head.mime ?? guessedMime,
      fileSizeBytes:
        head.size && !Number.isNaN(head.size) ? head.size : undefined,
      durationSeconds: videoProbe.durationSeconds,
      thumbnailUrl: videoProbe.thumbnailUrl,
    };

    return {
      ok: true,
      metadata,
      downloads: this.getAvailableDownloads(metadata),
    };
  },

  getAvailableDownloads(metadata: MediaMetadata) {
    const label =
      metadata.mimeType?.startsWith("audio/") ? "Original audio" : "Original file";
    return [
      {
        id: "original",
        label,
        url: metadata.sourceUrl,
        mimeType: metadata.mimeType,
      },
    ];
  },

  async download(option, onProgress) {
    const name =
      filenameFromUrl(option.url, "mediasaver-download") || "mediasaver-download";
    return downloadFile(option.url, name, onProgress);
  },
};