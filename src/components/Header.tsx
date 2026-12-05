"use client";

import { Menu, Settings, X } from "lucide-react";
import { useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

interface HeaderProps {
  onOpenSettings: () => void;
}

export function Header({ onOpenSettings }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-violet-500 text-sm font-bold text-white shadow-sm"
            aria-hidden
          >
            MS
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight text-foreground">MediaSaver</p>
            <p className="hidden text-xs text-muted sm:block">
              Save the media you are allowed to keep.
            </p>
          </div>
        </div>

        <nav className="hidden items-center gap-2 sm:flex" aria-label="Primary">
          <ThemeToggle />
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:border-accent/40 hover:bg-accent/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            aria-label="Open settings"
          >
            <Settings className="h-5 w-5" aria-hidden />
          </button>
        </nav>

        <div className="flex items-center gap-2 sm:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div id="mobile-nav" className="border-t border-border px-4 py-3 sm:hidden">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenSettings();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-foreground hover:bg-surface-elevated focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Settings className="h-5 w-5 text-muted" aria-hidden />
            Settings
          </button>
        </div>
      ) : null}
    </header>
  );
}