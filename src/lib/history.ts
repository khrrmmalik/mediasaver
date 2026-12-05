import type { HistoryRecord } from "./types";
import { STORAGE_KEYS } from "./types";

function isHistoryRecord(value: unknown): value is HistoryRecord {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    typeof r.title === "string" &&
    typeof r.originalUrl === "string" &&
    typeof r.platform === "string" &&
    typeof r.processedAt === "string" &&
    typeof r.status === "string"
  );
}

export function readHistory(): HistoryRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isHistoryRecord);
  } catch {
    return [];
  }
}

export function writeHistory(records: HistoryRecord[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(records));
}

export function addHistoryRecord(record: HistoryRecord): HistoryRecord[] {
  const existing = readHistory();
  const next = [record, ...existing].slice(0, 100);
  writeHistory(next);
  return next;
}

export function deleteHistoryRecord(id: string): HistoryRecord[] {
  const next = readHistory().filter((r) => r.id !== id);
  writeHistory(next);
  return next;
}

export function clearHistory(): HistoryRecord[] {
  writeHistory([]);
  return [];
}

export function createHistoryId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}