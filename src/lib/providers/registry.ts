import { detectPlatform } from "../platforms";
import type { MediaResult } from "../types";
import { directProvider } from "./direct";
import { createStubProvider } from "./stub";
import type { MediaProvider } from "./types";

const stubPlatforms = [
  "youtube",
  "instagram",
  "facebook",
  "tiktok",
  "x",
  "vimeo",
] as const;

const providers: MediaProvider[] = [
  directProvider,
  ...stubPlatforms.map((id) => createStubProvider(id)),
];

function providerForUrl(url: string): MediaProvider | null {
  for (const provider of providers) {
    if (provider.supports(url)) return provider;
  }
  return null;
}

export async function processMediaUrl(url: string): Promise<MediaResult> {
  const platform = detectPlatform(url);
  if (platform === "unknown") {
    return {
      ok: false,
      code: "not_integrated",
      platform: "unknown",
      message:
        "MediaSaver v1 only processes direct public media file links (for example .mp4 or .mp3 URLs). Social platform pages are not integrated yet.",
    };
  }

  const provider = providerForUrl(url);
  if (!provider) {
    return {
      ok: false,
      code: "not_integrated",
      platform,
      message: "No provider is available for this URL.",
    };
  }

  return provider.process(url);
}

export function getProviderForUrl(url: string): MediaProvider | null {
  return providerForUrl(url);
}