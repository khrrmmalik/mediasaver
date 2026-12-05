"use client";

import { useCallback, useMemo, useState } from "react";
import { Header } from "./Header";
import { URLInput } from "./URLInput";
import { PlatformBadges } from "./PlatformBadges";
import { VideoPreview } from "./VideoPreview";
import { DownloadOptions } from "./DownloadOptions";
import { DownloadHistory } from "./DownloadHistory";
import { SettingsPanel } from "./SettingsPanel";
import { ResultMessage } from "./ResultMessage";
import { Toast, type ToastState } from "./Toast";
import { useDownloadHistory } from "@/hooks/useDownloadHistory";
import { useTheme } from "@/hooks/useTheme";
import { createHistoryId } from "@/lib/history";
import { detectPlatform } from "@/lib/platforms";
import { getProviderForUrl, processMediaUrl } from "@/lib/providers/registry";
import type { MediaResult } from "@/lib/types";
import { validateMediaUrl } from "@/lib/validators";

export function Dashboard() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);
  const [result, setResult] = useState<MediaResult | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const { records, hydrated, add, remove, clear } = useDownloadHistory();
  const { preference, setPreference } = useTheme();

  const activePlatform = useMemo(() => {
    if (!url.trim()) return undefined;
    const v = validateMediaUrl(url);
    if (!v.valid || !v.normalized) return undefined;
    return detectPlatform(v.normalized);
  }, [url]);

  const showToast = useCallback((message: string, type: "success" | "error") => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const handleProcess = useCallback(async () => {
    setInputError(null);
    setResult(null);
    const validation = validateMediaUrl(url);
    if (!validation.valid || !validation.normalized) {
      setInputError(validation.error ?? "Invalid URL");
      return;
    }

    setLoading(true);
    try {
      const mediaResult = await processMediaUrl(validation.normalized);
      setResult(mediaResult);

      const platform = detectPlatform(validation.normalized);
      if (mediaResult.ok) {
        add({
          id: createHistoryId(),
          title: mediaResult.metadata.title,
          originalUrl: validation.normalized,
          platform,
          processedAt: new Date().toISOString(),
          status: "processed",
        });
      } else {
        add({
          id: createHistoryId(),
          title: `${platform} link`,
          originalUrl: validation.normalized,
          platform,
          processedAt: new Date().toISOString(),
          status:
            mediaResult.code === "cors_blocked" || mediaResult.code === "restricted"
              ? "blocked"
              : "failed",
        });
      }
    } catch {
      setInputError("Something went wrong while processing this URL.");
      showToast("Processing failed.", "error");
    } finally {
      setLoading(false);
    }
  }, [url, add, showToast]);

  const successResult = result?.ok ? result : null;
  const errorResult = result && !result.ok ? result : null;
  const provider =
    successResult && validateMediaUrl(url).normalized
      ? getProviderForUrl(validateMediaUrl(url).normalized!)
      : null;

  const handleDownloaded = useCallback(() => {
    const validation = validateMediaUrl(url);
    if (!validation.valid || !validation.normalized || !successResult) return;
    add({
      id: createHistoryId(),
      title: successResult.metadata.title,
      originalUrl: validation.normalized,
      platform: successResult.metadata.platform,
      processedAt: new Date().toISOString(),
      status: "downloaded",
    });
  }, [url, successResult, add]);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <main className="mx-auto max-w-3xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        <section className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Save allowed media, honestly
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            MediaSaver v1 supports direct public media file links your browser can access. Social
            platforms are detected but not integrated—use each platform&apos;s official export or
            save tools when permitted.
          </p>
        </section>

        <section className="rounded-3xl border border-border bg-surface p-4 shadow-sm sm:p-6">
          <URLInput
            value={url}
            onChange={setUrl}
            onSubmit={handleProcess}
            loading={loading}
            error={inputError}
          />
        </section>

        {successResult ? (
          <div className="space-y-4">
            <VideoPreview metadata={successResult.metadata} />
            {provider ? (
              <DownloadOptions
                metadata={successResult.metadata}
                downloads={successResult.downloads}
                provider={provider}
                onDownloaded={handleDownloaded}
                onToast={showToast}
              />
            ) : null}
          </div>
        ) : null}

        {errorResult ? (
          <div className="space-y-3">
            <ResultMessage result={errorResult} />
            {errorResult.code === "cors_blocked" && validateMediaUrl(url).normalized ? (
              <a
                href={validateMediaUrl(url).normalized}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                Open file in new tab →
              </a>
            ) : null}
          </div>
        ) : null}

        <PlatformBadges activePlatform={activePlatform} />
        <DownloadHistory
          records={records}
          hydrated={hydrated}
          onDelete={remove}
          onClear={clear}
        />
      </main>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        theme={preference}
        onThemeChange={setPreference}
        onClearHistory={() => {
          clear();
          showToast("History cleared.", "success");
        }}
      />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}