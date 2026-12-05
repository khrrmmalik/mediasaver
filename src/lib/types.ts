import type { PlatformId } from "./platforms";

export type IntegrationStatus = "supported" | "restricted" | "not_integrated";

export interface PlatformInfo {
  id: PlatformId;
  name: string;
  status: IntegrationStatus;
  officialHelpUrl?: string;
  officialHelpLabel?: string;
}

export type ProcessStatus = "processed" | "downloaded" | "failed" | "blocked";

export interface HistoryRecord {
  id: string;
  title: string;
  originalUrl: string;
  platform: PlatformId;
  processedAt: string;
  status: ProcessStatus;
}

export interface MediaMetadata {
  title: string;
  platform: PlatformId;
  sourceUrl: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  creator?: string;
  mimeType?: string;
  fileSizeBytes?: number;
  filename?: string;
}

export interface DownloadOption {
  id: string;
  label: string;
  url: string;
  mimeType?: string;
}

export type MediaResult =
  | {
      ok: true;
      metadata: MediaMetadata;
      downloads: DownloadOption[];
      corsBlocked?: boolean;
    }
  | {
      ok: false;
      code:
        | "not_integrated"
        | "restricted"
        | "validation_error"
        | "network_error"
        | "cors_blocked"
        | "unsupported_format";
      message: string;
      platform: PlatformId;
      officialHelpUrl?: string;
      officialHelpLabel?: string;
    };

export type ThemePreference = "light" | "dark" | "system";

export const APP_VERSION = "1.0.0";
export const STORAGE_KEYS = {
  history: "mediasaver_history_v1",
  theme: "mediasaver_theme_v1",
} as const;