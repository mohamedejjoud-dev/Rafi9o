/**
 * Rafi9i — Academic field match.
 * Space ResultsPage: the top field is an ink panel on the layered
 * color stack; the rest are ruled rows. Big tabular score, save
 * bookmark, strengths / to-prepare columns, next action.
 * Also used by the dashboard (no `index` → compact ruled row).
 */
"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Bookmark, Check, Target, Trophy } from "lucide-react";
import { RF } from "@/components/design/space";
import type { FieldMatch } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

/** Animated counter, space AnimatedNumber (650ms ease-out-expo). */
export function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      fromRef.current = value;
      return;
    }
    const from = fromRef.current;
    if (from === value) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    let start = 0;
    const dur = 650;
    const settle = window.setTimeout(() => {
      setDisplay(value);
      fromRef.current = value;
    }, dur + 150);
    const tick = (now: number) => {
      if (!start) start = now;
      const k = Math.max(0, Math.min(1, (now - start) / dur));
      const eased = 1 - Math.pow(2, -10 * k);
      const current = from + (value - from) * (k === 1 ? 1 : eased);
      setDisplay(Math.round(current));
      fromRef.current = current;
      if (k < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
    };
  }, [value]);
  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

/** Space RateBar: fill grows from 0 on mount (.65s ease-out). */
export function RateBar({ value, label }: { value: number; label?: string }) {
  const [width, setWidth] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? value
      : 0
  );
  useEffect(() => {
    const raf = requestAnimationFrame(() => setWidth(value));
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <div
      className="qe-progress mt-2.5 h-1.5 rounded-full bg-[#d8ded0] dark:bg-[#4f6049]"
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className="qe-progress-fill"
        style={{ width: `${Math.min(100, Math.max(0, width))}%` }}
      />
    </div>
  );
}

export interface FieldMatchCardProps {
  field: FieldMatch;
  primary?: boolean;
  detailed?: boolean;
  saved?: boolean;
  onToggleSave?: () => void;
  /** 0-based rank on the results pages; renders the 01/02/03 numeral. */
  index?: number;
}

export default function FieldMatchCard({
  field,
  primary = false,
  detailed = false,
  saved = false,
  onToggleSave,
  index,
}: FieldMatchCardProps) {
  const { t, locale } = useI18n();
  const pick = (fr: string, en: string, ar: string) =>
    locale === "ar" ? ar : locale === "en" ? en : fr;
  const ink = primary;

  const body = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          {primary && (
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-xs font-extrabold text-[#111613]">
              <Trophy className="h-3.5 w-3.5" aria-hidden />
              {t("preview.topMatch")}
            </span>
          )}
          <h3 className={`${RF.h3} ${ink ? RF.onPanelHeading : "text-foreground"}`}>
            {index !== undefined && (
              <span
                className="font-display me-3 text-base font-extrabold tabular-nums text-orange-500"
                aria-hidden
              >
                0{index + 1}
              </span>
            )}
            {field.name}
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`font-display ${RF.numXl} font-extrabold ${
              ink ? "text-orange-400" : "text-orange-600 dark:text-orange-400"
            }`}
          >
            <AnimatedNumber value={field.score} suffix="%" />
          </span>
          {onToggleSave && (
            <button
              type="button"
              onClick={onToggleSave}
              aria-pressed={saved}
              aria-label={t(saved ? "asm.field.unsave" : "asm.field.save", { name: field.name })}
              className={`qe-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                saved
                  ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300"
                  : ink
                    ? "border-[#f5f6f3]/30 text-[#c3cabd] hover:border-orange-400 hover:text-orange-300"
                    : "border-[#7d8a72] text-[#5b6654] hover:border-orange-400 hover:text-orange-600 dark:border-[#4f6049] dark:text-[#a9b59e] dark:hover:text-orange-300"
              }`}
            >
              <span key={String(saved)} className={saved ? "qe-mood-happy flex" : "flex"}>
                <Bookmark className="h-5 w-5" fill={saved ? "currentColor" : "none"} aria-hidden />
              </span>
            </button>
          )}
        </div>
      </div>

      <RateBar value={field.score} label={t("asm.score.aria")} />

      <p
        className={`${RF.small} mt-4 max-w-3xl ${detailed ? "" : "line-clamp-3"} ${
          ink ? RF.onPanelDim : "text-[#414c3d] dark:text-[#c9d2c0]"
        }`}
      >
        {field.explanation}
      </p>

      {detailed && (
        <div className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">
          <div>
            <h4
              className={`text-sm font-extrabold ${
                ink ? "text-[#93b29b]" : "text-[#3e4a41] dark:text-[#93b29b]"
              }`}
            >
              {pick("Tes atouts", "Your strengths", "نقاط قوتك")}
            </h4>
            <ul className="mt-2.5 space-y-2">
              {field.strengths.map((s) => (
                <li
                  key={s}
                  className={`flex items-start gap-2 text-sm ${
                    ink ? RF.onPanel : "text-[#414c3d] dark:text-[#c9d2c0]"
                  }`}
                >
                  <Check
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      ink ? "text-[#93b29b]" : "text-[#3e4a41] dark:text-[#93b29b]"
                    }`}
                    strokeWidth={3}
                    aria-hidden
                  />
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4
              className={`text-sm font-extrabold ${
                ink ? "text-orange-300" : "text-orange-700 dark:text-orange-300"
              }`}
            >
              {pick("À préparer", "To prepare for", "ما يجب تحضيره")}
            </h4>
            <ul className="mt-2.5 space-y-2">
              {field.potentialChallenges.map((c) => (
                <li
                  key={c}
                  className={`flex items-start gap-2 text-sm ${
                    ink ? RF.onPanel : "text-[#414c3d] dark:text-[#c9d2c0]"
                  }`}
                >
                  <Target className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" aria-hidden />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {(detailed || primary) && field.nextAction && (
        <p className={`${RF.small} mt-8 max-w-3xl font-medium ${ink ? RF.onPanel : "text-foreground"}`}>
          <strong className="text-orange-600 dark:text-orange-400">
            {pick("Prochaine action — ", "Next action — ", "الخطوة التالية — ")}
          </strong>
          {field.nextAction}
        </p>
      )}

      {!detailed && !primary && field.potentialChallenges.length > 0 && (
        <p className={`${RF.small} mt-4 flex items-start gap-2 text-[#414c3d] dark:text-[#c9d2c0]`}>
          <Target className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" aria-hidden />
          {field.potentialChallenges[0]}
        </p>
      )}
    </>
  );

  const riseStyle =
    index !== undefined ? ({ "--d": `${index * 0.06}s` } as CSSProperties) : undefined;

  if (primary) {
    return (
      <article className="qe-rise qe-stack relative rounded-[1.25rem]" style={riseStyle}>
        <div className={`${RF.panel} ${RF.panelBg} ${RF.onPanel} relative`}>{body}</div>
      </article>
    );
  }

  return (
    <article
      className={`qe-rise border-b border-[#bcc7ae] dark:border-[#4f6049] ${index !== undefined ? "py-12" : "py-6"}`}
      style={riseStyle}
    >
      {body}
    </article>
  );
}
