import { detectPlatform, PLATFORM_CATALOG, type PlatformId } from "../platforms";
import type { MediaResult } from "../types";
import type { MediaProvider } from "./types";

type StubPlatform = Exclude<PlatformId, "direct" | "unknown">;

export function createStubProvider(platformId: StubPlatform): MediaProvider {
  const catalog = PLATFORM_CATALOG[platformId];

  return {
    id: platformId,

    supports(url: string): boolean {
      return detectPlatform(url) === platformId;
    },

    async process(): Promise<MediaResult> {
      const status = catalog.status;
      if (status === "restricted") {
        return {
          ok: false,
          code: "restricted",
          platform: platformId,
          message: `${catalog.name} limits third-party saving. Use the platform’s official options when you are allowed to keep a copy.`,
          officialHelpUrl: catalog.officialHelpUrl,
          officialHelpLabel: catalog.officialHelpLabel,
        };
      }
      return {
        ok: false,
        code: "not_integrated",
        platform: platformId,
        message: `${catalog.name} is not integrated in MediaSaver v1. MediaSaver does not bypass platform protections or download without authorization.`,
        officialHelpUrl: catalog.officialHelpUrl,
        officialHelpLabel: catalog.officialHelpLabel,
      };
    },

    getAvailableDownloads() {
      return [];
    },

    async download() {
      throw new Error("No downloads available for this source in v1.");
    },
  };
}