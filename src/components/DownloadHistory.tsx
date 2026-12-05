"use client";

import { History, Trash2 } from "lucide-react";
import { PLATFORM_CATALOG } from "@/lib/platforms";
import type { HistoryRecord } from "@/lib/types";

const statusLabels: Record<HistoryRecord["status"], string> = {
  processed: "Processed",
  downloaded: "Downloaded",
  failed: "Failed",
  blocked: "Blocked",
};

interface DownloadHistoryProps {
  records: HistoryRecord[];
  hydrated: boolean;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export function DownloadHistory({
  records,
  hydrated,
  onDelete,
  onClear,
}: DownloadHistoryProps) {
  return (
    <section className="space-y-3" aria-label="History">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-muted" aria-hidden />
          <h2 className="text-sm font-semibold text-foreground">History</h2>
        </div>
        {records.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium text-danger hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-danger"
          >
            Clear all
          </button>
        ) : null}
      </div>

      {!hydrated ? (
        <p className="text-sm text-muted">Loading history…</p>
      ) : records.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface/50 px-4 py-8 text-center">
          <p className="text-sm font-medium text-foreground">No history yet</p>
          <p className="mt-1 text-xs text-muted">
            Processed URLs appear here. Files are never stored—only the link and status.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {records.map((record) => (
            <li
              key={record.id}
              className="rounded-2xl border border-border bg-surface p-3 transition-colors hover:border-border/80"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{record.title}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {PLATFORM_CATALOG[record.platform].name} ·{" "}
                    {new Date(record.processedAt).toLocaleString()}
                  </p>
                  <p className="mt-1 truncate text-xs text-muted" title={record.originalUrl}>
                    {record.originalUrl}
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      record.status === "downloaded"
                        ? "bg-success/10 text-success"
                        : record.status === "processed"
                          ? "bg-accent/10 text-accent"
                          : record.status === "blocked"
                            ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                            : "bg-danger/10 text-danger"
                    }`}
                  >
                    {statusLabels[record.status]}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(record.id)}
                  className="rounded-lg p-2 text-muted hover:bg-surface-elevated hover:text-danger focus-visible:outline focus-visible:outline-2 focus-visible:outline-danger"
                  aria-label={`Delete ${record.title} from history`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}