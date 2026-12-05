"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { useEffect } from "react";

export interface ToastState {
  id: number;
  message: string;
  type: "success" | "error";
}

interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 4200);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const Icon = toast.type === "success" ? CheckCircle2 : XCircle;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      <div
        role="status"
        className={`pointer-events-auto flex max-w-md items-center gap-2 rounded-2xl border px-4 py-3 text-sm shadow-lg animate-in-fade ${
          toast.type === "success"
            ? "border-success/30 bg-background text-foreground"
            : "border-danger/30 bg-background text-foreground"
        }`}
      >
        <Icon
          className={`h-5 w-5 ${toast.type === "success" ? "text-success" : "text-danger"}`}
          aria-hidden
        />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}