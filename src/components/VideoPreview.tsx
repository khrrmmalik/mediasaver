import { Clock, Film } from "lucide-react";
import { PLATFORM_CATALOG } from "@/lib/platforms";
import type { MediaMetadata } from "@/lib/types";

function formatDuration(seconds?: number): string | null {
  if (!seconds || seconds <= 0) return null;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatBytes(bytes?: number): string | null {
  if (!bytes || bytes <= 0) return null;
  const units = ["B", "KB", "MB", "GB"] as const;
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`;
}

interface VideoPreviewProps {
  metadata: MediaMetadata;
}

export function VideoPreview({ metadata }: VideoPreviewProps) {
  const platformName = PLATFORM_CATALOG[metadata.platform].name;
  const duration = formatDuration(metadata.durationSeconds);
  const size = formatBytes(metadata.fileSizeBytes);

  return (
    <article className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm animate-in-fade">
      <div className="grid gap-4 p-4 sm:grid-cols-[160px_1fr] sm:p-5">
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-surface-elevated sm:aspect-square">
          {metadata.thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={metadata.thumbnailUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[120px] items-center justify-center text-muted">
              <Film className="h-8 w-8" aria-hidden />
            </div>
          )}
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-accent">
            {platformName}
          </p>
          <h3 className="text-lg font-semibold leading-snug text-foreground">
            {metadata.title}
          </h3>
          <dl className="grid grid-cols-1 gap-2 text-sm text-muted sm:grid-cols-2">
            {metadata.mimeType ? (
              <div>
                <dt className="sr-only">Type</dt>
                <dd>{metadata.mimeType}</dd>
              </div>
            ) : null}
            {size ? (
              <div>
                <dt className="sr-only">Size</dt>
                <dd>{size}</dd>
              </div>
            ) : null}
            {duration ? (
              <div className="inline-flex items-center gap-1">
                <Clock className="h-4 w-4" aria-hidden />
                <span>{duration}</span>
              </div>
            ) : null}
            {metadata.creator ? (
              <div>
                <dt className="sr-only">Creator</dt>
                <dd>{metadata.creator}</dd>
              </div>
            ) : null}
          </dl>
          <p className="truncate text-xs text-muted" title={metadata.sourceUrl}>
            {metadata.sourceUrl}
          </p>
        </div>
      </div>
    </article>
  );
}