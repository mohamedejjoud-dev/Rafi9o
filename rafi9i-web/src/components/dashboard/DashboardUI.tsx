/**
 * Rafi9i — Dashboard presentation primitives, mirrored from the space
 * dashboard (rafi9i-space App.tsx): RateBar, TextAction, ruled field rows.
 * Presentation only — data and handlers stay with the pages.
 */
"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark } from "lucide-react";
import { RF } from "@/components/design/space";
import CountUp from "@/components/motion/CountUp";
import { useI18n } from "@/lib/i18n";
import type { FieldMatch } from "@/lib/types";

/** Space pick(): inline FR/EN/AR for copy that has no dictionary key. */
export function pick(locale: string, fr: string, en: string, ar: string): string {
  return locale === "ar" ? ar : locale === "en" ? en : fr;
}

/** Space RateBar: 1.5-height orange fill on a hairline track, animated in. */
export function RateBar({ value, label }: { value: number; label?: string }) {
  const safe = Math.max(0, Math.min(100, value));
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWidth(safe);
      return;
    }
    const raf = requestAnimationFrame(() => setWidth(safe));
    return () => cancelAnimationFrame(raf);
  }, [safe]);
  return (
    <div
      className="qe-progress mt-2.5 h-1.5 rounded-full bg-[#d8ded0] dark:bg-[#2a332d]"
      role="progressbar"
      aria-valuenow={Math.round(safe)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="qe-progress-fill" style={{ width: `${width}%` }} />
    </div>
  );
}

/** Space TextAction: quiet text link, orange rule, travelling arrow. */
export function TextActionLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2 py-2 text-sm font-extrabold text-foreground transition-colors duration-200 hover:text-orange-700 dark:hover:text-orange-300 ${className}`}
    >
      <span className="border-b-2 border-orange-500 pb-0.5">{children}</span>
      <ArrowRight
        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
        aria-hidden
      />
    </Link>
  );
}

/**
 * Space orientation/saved ruled row: index, rf-h3 name, big orange score,
 * bookmark toggle (or remove text action on the saved tab), bar, explanation.
 */
export function FieldRow({
  field,
  index,
  saved,
  onToggleSave,
  removeAction = false,
}: {
  field: FieldMatch;
  index?: number;
  saved?: boolean;
  onToggleSave?: () => void;
  removeAction?: boolean;
}) {
  const { locale } = useI18n();
  return (
    <article
      className={`qe-rise ${RF.row} border-b ${RF.hairline}`}
      style={{ "--d": `${(index ?? 0) * 0.05}s` } as CSSProperties}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h3 className={`${RF.h3} text-foreground`}>
          {index !== undefined && (
            <span className="qe-numeral me-3 text-base text-orange-500" aria-hidden>
              0{index + 1}
            </span>
          )}
          {field.name}
        </h3>
        <div className="flex items-center gap-3">
          <span className={`${RF.numLg} text-orange-600 dark:text-orange-400`}>
            <CountUp value={`${Math.round(field.score)}%`} />
          </span>
          {onToggleSave && !removeAction && (
            <button
              type="button"
              aria-pressed={saved}
              aria-label={`${pick(locale, "Enregistrer", "Save", "حفظ")} ${field.name}`}
              onClick={onToggleSave}
              className={`qe-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border ${
                saved
                  ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300"
                  : "border-[#7d8a72] text-muted-foreground hover:border-orange-400 hover:text-orange-600 dark:border-[#2a332d] dark:hover:text-orange-300"
              }`}
            >
              <Bookmark className="h-5 w-5" fill={saved ? "currentColor" : "none"} aria-hidden />
            </button>
          )}
        </div>
      </div>
      <RateBar value={field.score} label={field.name} />
      <p className={`${RF.small} mt-3 line-clamp-2 max-w-3xl text-muted-foreground`}>
        {field.explanation}
      </p>
      {onToggleSave && removeAction && (
        <button
          type="button"
          onClick={onToggleSave}
          className="mt-4 cursor-pointer py-1 text-sm font-extrabold text-muted-foreground transition-colors duration-200 hover:text-red-600"
        >
          {pick(locale, "Retirer des favoris", "Remove from favorites", "إزالة من المفضلة")}
        </button>
      )}
    </article>
  );
}
