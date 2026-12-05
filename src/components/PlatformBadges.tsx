import { Check, Clock, ShieldAlert } from "lucide-react";
import {
  DISPLAY_PLATFORMS,
  PLATFORM_CATALOG,
  type PlatformId,
} from "@/lib/platforms";

const statusConfig = {
  supported: {
    icon: Check,
    label: "Supported",
    className: "border-success/30 bg-success/10 text-success",
  },
  restricted: {
    icon: ShieldAlert,
    label: "Restricted",
    className: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  not_integrated: {
    icon: Clock,
    label: "Not integrated",
    className: "border-border bg-surface text-muted",
  },
} as const;

interface PlatformBadgesProps {
  activePlatform?: PlatformId;
}

export function PlatformBadges({ activePlatform }: PlatformBadgesProps) {
  return (
    <section aria-label="Platform support" className="space-y-3">
      <div className="flex items-end justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">Platforms</h2>
        <p className="text-xs text-muted">Detection ≠ permission to download</p>
      </div>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {DISPLAY_PLATFORMS.map((id) => {
          const info = PLATFORM_CATALOG[id];
          const cfg = statusConfig[info.status];
          const Icon = cfg.icon;
          const active = activePlatform === id;
          return (
            <li
              key={id}
              className={`rounded-2xl border p-3 transition-shadow ${active ? "border-accent shadow-sm ring-1 ring-accent/20" : "border-border bg-surface"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-foreground">{info.name}</p>
                  <p className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${cfg.className}`}>
                    <Icon className="h-3 w-3" aria-hidden />
                    {cfg.label}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}