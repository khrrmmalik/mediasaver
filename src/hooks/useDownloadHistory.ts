"use client";

import { useCallback, useEffect, useState } from "react";
import {
  addHistoryRecord,
  clearHistory,
  deleteHistoryRecord,
  readHistory,
} from "@/lib/history";
import type { HistoryRecord } from "@/lib/types";

export function useDownloadHistory() {
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setRecords(readHistory());
    setHydrated(true);
  }, []);

  const add = useCallback((record: HistoryRecord) => {
    setRecords(addHistoryRecord(record));
  }, []);

  const remove = useCallback((id: string) => {
    setRecords(deleteHistoryRecord(id));
  }, []);

  const clear = useCallback(() => {
    setRecords(clearHistory());
  }, []);

  return { records, hydrated, add, remove, clear };
}