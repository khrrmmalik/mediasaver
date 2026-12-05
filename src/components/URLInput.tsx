"use client";

import { ClipboardPaste, Loader2, X } from "lucide-react";
import { useCallback, useState } from "react";
import { urlInputSchema } from "@/lib/validators";

interface URLInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading?: boolean;
  error?: string | null;
}

export function URLInput({
  value,
  onChange,
  onSubmit,
  loading = false,
  error,
}: URLInputProps) {
  const [pasteMessage, setPasteMessage] = useState<string | null>(null);

  const handlePaste = useCallback(async () => {
    setPasteMessage(null);
    try {
      if (!navigator.clipboard?.readText) {
        setPasteMessage("Clipboard paste is not available in this browser.");
        return;
      }
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setPasteMessage("Clipboard is empty.");
        return;
      }
      onChange(text.trim());
    } catch {
      setPasteMessage("Could not read clipboard. Long-press to paste instead.");
    }
  }, [onChange]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = urlInputSchema.safeParse(value);
    if (!parsed.success) return;
    onSubmit();
  };

  const parsedInput = value.trim() ? urlInputSchema.safeParse(value) : null;
  const validationMessage =
    error ??
    (parsedInput && !parsedInput.success
      ? parsedInput.error.issues[0]?.message
      : null);

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      <label htmlFor="media-url" className="block text-sm font-medium text-foreground">
        Media URL
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <input
            id="media-url"
            name="media-url"
            type="url"
            inputMode="url"
            autoComplete="off"
            placeholder="https://…/file.mp4"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={Boolean(validationMessage)}
            aria-describedby={validationMessage ? "url-error" : undefined}
            className="h-12 w-full rounded-2xl border border-border bg-surface px-4 pr-12 text-base text-foreground shadow-sm transition-colors placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
          {value ? (
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted hover:bg-surface-elevated hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              aria-label="Clear URL"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handlePaste}
            className="inline-flex h-12 min-w-[3rem] items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-accent/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ClipboardPaste className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Paste</span>
          </button>
          <button
            type="submit"
            disabled={loading || !urlInputSchema.safeParse(value).success}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-accent px-5 text-sm font-semibold text-white transition-transform hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-none"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Processing
              </>
            ) : (
              "Process URL"
            )}
          </button>
        </div>
      </div>
      {validationMessage ? (
        <p id="url-error" role="alert" className="text-sm text-danger">
          {validationMessage}
        </p>
      ) : null}
      {pasteMessage ? (
        <p className="text-sm text-muted">{pasteMessage}</p>
      ) : null}
    </form>
  );
}