"use client";

import { Download, ExternalLink, Share2 } from "lucide-react";
import { useState } from "react";
import { canShareFiles } from "@/lib/download";
import type { DownloadOption, MediaMetadata } from "@/lib/types";
import type { MediaProvider } from "@/lib/providers/types";

interface DownloadOptionsProps {
  metadata: MediaMetadata;
  downloads: DownloadOption[];
  provider: MediaProvider;
  onDownloaded: () => void;
  onToast: (message: string, type: "success" | "error") => void;
}

export function DownloadOptions({
  metadata,
  downloads,
  provider,
  onDownloaded,
  onToast,
}: DownloadOptionsProps) {
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const handleDownload = async (option: DownloadOption) => {
    setBusy(true);
    setProgress(null);
    try {
      const mode = await provider.download(option, (p) => {
        setProgress(p.percent);
      });
      onDownloaded();
      onToast(
        mode === "streamed" ? "Download saved to your device." : "Opened download in a new tab.",
        "success"
      );
    } catch {
      onToast("Download failed. Try opening the file in a new tab.", "error");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const handleShare = async () => {
    if (!(await canShareFiles())) {
      onToast("Sharing is not available on this device.", "error");
      return;
    }
    try {
      await navigator.share({
        title: metadata.title,
        text: metadata.title,
        url: metadata.sourceUrl,
      });
    } catch {
      /* user cancelled */
    }
  };

  return (
    <section className="space-y-3" aria-label="Download options">
      <h2 className="text-sm font-semibold text-foreground">Download</h2>
      <ul className="space-y-2">
        {downloads.map((option) => (
          <li key={option.id}>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleDownload(option)}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-left transition-colors hover:border-accent/40 hover:bg-accent/5 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span>
                <span className="block text-sm font-medium text-foreground">{option.label}</span>
                {option.mimeType ? (
                  <span className="text-xs text-muted">{option.mimeType}</span>
                ) : null}
              </span>
              <Download className="h-5 w-5 shrink-0 text-accent" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {progress !== null ? (
        <div className="space-y-1">
          <div className="h-2 overflow-hidden rounded-full bg-surface-elevated">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${progress}%` }}
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
          <p className="text-xs text-muted">{progress}%</p>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2 pt-1">
        <a
          href={metadata.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-surface-elevated focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <ExternalLink className="h-4 w-4" aria-hidden />
          Open in new tab
        </a>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-surface-elevated focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Share2 className="h-4 w-4" aria-hidden />
          Share link
        </button>
      </div>
    </section>
  );
}