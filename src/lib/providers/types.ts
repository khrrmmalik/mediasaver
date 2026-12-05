import type { DownloadOption, MediaMetadata, MediaResult } from "../types";
import type { PlatformId } from "../platforms";
import type { DownloadProgress } from "../download";

export interface MediaProvider {
  readonly id: PlatformId;
  supports(url: string): boolean;
  process(url: string): Promise<MediaResult>;
  getAvailableDownloads(metadata: MediaMetadata): DownloadOption[];
  download(
    option: DownloadOption,
    onProgress?: (progress: DownloadProgress) => void
  ): Promise<"streamed" | "link">;
}