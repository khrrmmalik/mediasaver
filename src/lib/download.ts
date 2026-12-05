export interface DownloadProgress {
  loaded: number;
  total: number | null;
  percent: number | null;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = "noopener noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function triggerLinkDownload(url: string, filename?: string): void {
  const anchor = document.createElement("a");
  anchor.href = url;
  if (filename) anchor.download = filename;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

/** Browser-side download with optional progress when Content-Length is exposed. */
export async function downloadFile(
  url: string,
  filename: string,
  onProgress?: (progress: DownloadProgress) => void
): Promise<"streamed" | "link"> {
  const response = await fetch(url, { method: "GET", mode: "cors" });
  if (!response.ok) {
    throw new Error(`Download failed (${response.status})`);
  }

  const totalHeader = response.headers.get("Content-Length");
  const total = totalHeader ? Number(totalHeader) : null;
  const body = response.body;

  if (!body || total === null || Number.isNaN(total)) {
    onProgress?.({ loaded: 0, total: null, percent: null });
    triggerLinkDownload(url, filename);
    return "link";
  }

  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      loaded += value.length;
      onProgress?.({
        loaded,
        total,
        percent: Math.min(100, Math.round((loaded / total) * 100)),
      });
    }
  }

  const blob = new Blob(chunks as BlobPart[], {
    type: response.headers.get("Content-Type") ?? "application/octet-stream",
  });
  triggerBlobDownload(blob, filename);
  return "streamed";
}

export function filenameFromUrl(url: string, fallback = "download"): string {
  try {
    const pathname = new URL(url).pathname;
    const segment = pathname.split("/").filter(Boolean).pop();
    if (segment && segment.includes(".")) return decodeURIComponent(segment);
  } catch {
    /* ignore */
  }
  return fallback;
}

export async function canShareFiles(): Promise<boolean> {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    (typeof navigator.canShare !== "function" ||
      navigator.canShare({ title: "MediaSaver" }))
  );
}