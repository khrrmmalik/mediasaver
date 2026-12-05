"use client";

import { X } from "lucide-react";
import { DISPLAY_PLATFORMS, PLATFORM_CATALOG } from "@/lib/platforms";
import type { ThemePreference } from "@/lib/types";
import { APP_VERSION } from "@/lib/types";

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
  theme: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
  onClearHistory: () => void;
}

export function SettingsPanel({
  open,
  onClose,
  theme,
  onThemeChange,
  onClearHistory,
}: SettingsPanelProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
        aria-label="Close settings"
        onClick={onClose}
      />
      <aside
        className="relative flex h-full w-full max-w-md flex-col border-l border-border bg-background shadow-2xl animate-in-slide"
        aria-label="Settings"
        role="dialog"
        aria-modal="true"
      >
        <PanelHeader onClose={onClose} />
        <div className="flex-1 overflow-y-auto space-y-8 p-5">
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Appearance</h3>
            <div className="grid grid-cols-3 gap-2">
              {(["light", "dark", "system"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => onThemeChange(option)}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium capitalize transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                    theme === option
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-border bg-surface text-foreground hover:border-accent/30"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Data</h3>
            <button
              type="button"
              onClick={onClearHistory}
              className="w-full rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-left text-sm font-medium text-danger hover:bg-danger/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-danger"
            >
              Clear download history
            </button>
            <p className="text-xs leading-relaxed text-muted">
              History is stored only in this browser via localStorage. MediaSaver never uploads
              URLs to a server in v1 and never stores media files.
            </p>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Supported in v1</h3>
            <ul className="space-y-2 text-sm text-muted">
              {DISPLAY_PLATFORMS.map((id) => {
                const info = PLATFORM_CATALOG[id];
                return (
                  <li key={id} className="flex justify-between gap-2 border-b border-border/60 pb-2">
                    <span className="text-foreground">{info.name}</span>
                    <span className="text-xs capitalize">{info.status.replace("_", " ")}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="space-y-2 text-xs text-muted">
            <p>
              <span className="font-medium text-foreground">Privacy:</span> No accounts, no
              passwords, no session cookies collected by this app.
            </p>
            <p>Version {APP_VERSION}</p>
          </section>
        </div>
      </aside>
    </div>
  );
}

function PanelHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-border px-5 py-4">
      <h2 className="text-base font-semibold text-foreground">Settings</h2>
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-2 text-muted hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        aria-label="Close settings panel"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
}