import { AlertTriangle, Info } from "lucide-react";
import type { MediaResult } from "@/lib/types";
import { PLATFORM_CATALOG } from "@/lib/platforms";

interface ResultMessageProps {
  result: Extract<MediaResult, { ok: false }>;
}

export function ResultMessage({ result }: ResultMessageProps) {
  const platformName = PLATFORM_CATALOG[result.platform].name;
  const isCors = result.code === "cors_blocked";
  const Icon = isCors ? AlertTriangle : Info;

  return (
    <div
      role="status"
      className={`rounded-3xl border p-4 sm:p-5 ${
        isCors
          ? "border-amber-500/30 bg-amber-500/10"
          : "border-border bg-surface"
      } animate-in-fade`}
    >
      <div className="flex gap-3">
        <Icon
          className={`mt-0.5 h-5 w-5 shrink-0 ${isCors ? "text-amber-700 dark:text-amber-300" : "text-accent"}`}
          aria-hidden
        />
        <div className="space-y-3">
          <div>
            <p className="text-sm font-semibold text-foreground">{platformName}</p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/90">{result.message}</p>
          </div>
          {result.officialHelpUrl && result.officialHelpLabel ? (
            <a
              href={result.officialHelpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex text-sm font-medium text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {result.officialHelpLabel} →
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}