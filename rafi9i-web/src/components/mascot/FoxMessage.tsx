/**
 * Rafi9i — Rafi's speech bubble
 * The Space rafi chat bubble (orange-100 panel, orange-200 hairline,
 * 1.25rem radius with a squared start corner), with Rafi's identity
 * header and an optional progress line.
 */
"use client";

import Image from "next/image";
import { useI18n } from "@/lib/i18n";

export interface FoxMessageProps {
  message: string;
  /** Optional 0–100 progress shown as a small bar under the text. */
  progress?: number;
  compact?: boolean;
  className?: string;
}

export default function FoxMessage({ message, progress, compact = false, className = "" }: FoxMessageProps) {
  const { t } = useI18n();
  const safe = typeof progress === "number" ? Math.max(0, Math.min(100, progress)) : undefined;

  return (
    <div
      className={`relative rounded-[1.25rem] rounded-ss-md border border-orange-200 bg-orange-100 px-5 py-4 text-[#111613] dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-50 ${
        compact ? "max-w-xs" : "max-w-md"
      } ${className}`}
    >
      {/* Speech balloon pointer */}
      <div className="absolute -start-2 bottom-3.5 h-3 w-3 -rotate-45 border-b border-s border-orange-200 bg-orange-100 rtl:rotate-45 dark:border-orange-800/70 dark:bg-orange-950/60" />

      {/* Header with Rafi's identity */}
      <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-orange-200 pb-1 dark:border-orange-800/70">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-foreground flex items-center gap-1">
            <Image src="/images/rafi9i-mark.png" alt="" width={16} height={16} aria-hidden />
            {t("pub.mascot.name")}
          </span>
          <span className="rounded-full border border-orange-200 bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold text-orange-700 dark:border-orange-800/70 dark:bg-orange-950/40 dark:text-orange-300">
            {t("pub.mascot.role")}
          </span>
        </div>
      </div>

      <p className={compact ? "text-sm leading-[1.6]" : "text-[0.95rem] leading-[1.66]"}>{message}</p>

      {safe !== undefined && (
        <div className="mt-2.5 flex items-center gap-2">
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-orange-200/70 dark:bg-orange-800/50"
            role="progressbar"
            aria-valuenow={safe}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-orange-500 transition-[width] duration-[650ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
              style={{ width: `${safe}%` }}
            />
          </div>
          <span className="text-[11px] font-bold text-orange-700 dark:text-orange-300">{safe}%</span>
        </div>
      )}
    </div>
  );
}
