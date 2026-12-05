export type PlatformId =
  | "youtube"
  | "instagram"
  | "facebook"
  | "tiktok"
  | "x"
  | "vimeo"
  | "direct"
  | "unknown";

const DIRECT_MEDIA_EXTENSIONS = new Set([
  ".mp4",
  ".webm",
  ".mov",
  ".m4v",
  ".mkv",
  ".m4a",
  ".mp3",
  ".ogg",
  ".wav",
  ".aac",
  ".flac",
]);

function hostMatches(hostname: string, base: string): boolean {
  const h = hostname.toLowerCase();
  const b = base.toLowerCase();
  return h === b || h.endsWith(`.${b}`);
}

export function detectPlatform(url: string): PlatformId {
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return "unknown";
  }

  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname.toLowerCase();

  if (hostMatches(host, "youtube.com") || host === "youtu.be" || hostMatches(host, "m.youtube.com")) {
    return "youtube";
  }
  if (hostMatches(host, "instagram.com")) {
    return "instagram";
  }
  if (hostMatches(host, "facebook.com") || host === "fb.watch" || hostMatches(host, "fb.com")) {
    return "facebook";
  }
  if (hostMatches(host, "tiktok.com")) {
    return "tiktok";
  }
  if (host === "x.com" || hostMatches(host, "twitter.com")) {
    return "x";
  }
  if (hostMatches(host, "vimeo.com")) {
    return "vimeo";
  }

  for (const ext of DIRECT_MEDIA_EXTENSIONS) {
    if (path.endsWith(ext)) {
      return "direct";
    }
  }

  const lastSegment = path.split("/").pop() ?? "";
  if (lastSegment.includes(".") && DIRECT_MEDIA_EXTENSIONS.has(`.${lastSegment.split(".").pop()}`)) {
    return "direct";
  }

  return "unknown";
}

export const PLATFORM_CATALOG: Record<
  PlatformId,
  {
    name: string;
    status: "supported" | "restricted" | "not_integrated";
    officialHelpUrl?: string;
    officialHelpLabel?: string;
  }
> = {
  direct: {
    name: "Direct media link",
    status: "supported",
  },
  youtube: {
    name: "YouTube",
    status: "not_integrated",
    officialHelpUrl: "https://support.google.com/youtube/answer/10542581",
    officialHelpLabel: "YouTube Premium offline downloads",
  },
  instagram: {
    name: "Instagram",
    status: "not_integrated",
    officialHelpUrl: "https://help.instagram.com/181231772500920",
    officialHelpLabel: "Download your Instagram information",
  },
  facebook: {
    name: "Facebook",
    status: "not_integrated",
    officialHelpUrl: "https://www.facebook.com/dyi",
    officialHelpLabel: "Download your Facebook information",
  },
  tiktok: {
    name: "TikTok",
    status: "restricted",
    officialHelpUrl: "https://support.tiktok.com/en/using-tiktok/exploring-videos/saving-videos",
    officialHelpLabel: "TikTok save (when the creator allows it)",
  },
  x: {
    name: "X (Twitter)",
    status: "not_integrated",
    officialHelpUrl: "https://help.x.com/en/managing-your-account/how-to-download-your-x-archive",
    officialHelpLabel: "Download your X data archive",
  },
  vimeo: {
    name: "Vimeo",
    status: "restricted",
    officialHelpUrl: "https://help.vimeo.com/hc/en-us/articles/12426200053905-How-do-I-download-a-video",
    officialHelpLabel: "Vimeo download (when enabled by the owner)",
  },
  unknown: {
    name: "Unknown source",
    status: "not_integrated",
  },
};

export const DISPLAY_PLATFORMS: PlatformId[] = [
  "youtube",
  "instagram",
  "facebook",
  "tiktok",
  "x",
  "vimeo",
  "direct",
];