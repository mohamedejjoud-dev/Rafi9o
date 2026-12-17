/**
 * Rafi9i — One focused question per screen (Developer 2)
 * Mobile-friendly answer cards, keyboard accessible.
 */
"use client";

import { Check } from "lucide-react";
import type { AssessmentQuestion } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

export interface QuestionCardProps {
  question: AssessmentQuestion;
  value: unknown;
  error?: string;
  onChange: (value: unknown) => void;
}

function optionClasses(selected: boolean, anySelected = false): string {
  return [
    "qe-press group flex w-full items-start gap-4 border-b border-[var(--qe-hairline)] px-2 py-5 text-start",
    "min-h-[56px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500",
    selected
      ? "bg-foreground text-background"
      : `text-foreground hover:text-orange-700 dark:hover:text-orange-300 ${anySelected ? "opacity-65" : ""}`,
  ].join(" ");
}

export default function QuestionCard({ question, value, error, onChange }: QuestionCardProps) {
  const { locale, dir } = useI18n();
  const { type } = question;

  /* ---------------- Scale (1–5) ---------------- */
  if (type === "scale" && question.scale) {
    const { min, max, minLabel, maxLabel } = question.scale;
    const current = typeof value === "number" ? value : undefined;
    const scaleValues = Array.from({ length: max - min + 1 }, (_, i) => min + i);
    return (
      <div dir={dir}>
        <div
          role="radiogroup"
          aria-labelledby={`q-${question.id}`}
          className="flex flex-wrap items-stretch justify-between gap-2 sm:gap-3"
        >
          {scaleValues.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={current === n}
              onClick={() => onChange(n)}
              className={[
                "qe-press flex h-14 min-w-[52px] flex-1 items-center justify-center rounded-full border qe-numeral text-lg",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2",
                current === n
                  ? "border-foreground bg-foreground text-background"
                  : "border-[var(--qe-hairline)] text-muted-foreground hover:border-orange-500 hover:text-foreground",
              ].join(" ")}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-stone-500 dark:text-stone-400">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
        {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}
      </div>
    );
  }

  /* ---------------- Single choice ---------------- */
  if (type === "single") {
    return (
      <div dir={dir}>
        <div role="radiogroup" aria-labelledby={`q-${question.id}`} className="qe-spotlight-group">
          {question.options?.map((opt) => {
            const selected = value === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange(opt.value)}
                className={optionClasses(selected, value !== undefined && value !== null)}
              >
                <span className="qe-numeral shrink-0 text-orange-500" aria-hidden>{String.fromCharCode(65 + (question.options?.indexOf(opt) ?? 0))}</span>
                <span className="font-display text-lg font-bold leading-snug">{opt.label}</span>
              </button>
            );
          })}
        </div>
        {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}
      </div>
    );
  }

  /* ---------------- Multi choice ---------------- */
  const selectedList = Array.isArray(value) ? (value as string[]) : [];
  const atMax = question.maxSelections !== undefined && selectedList.length >= question.maxSelections;

  const countLabel =
    locale === "ar"
      ? `${selectedList.length} محدد${question.maxSelections ? ` / ${question.maxSelections}` : ""}`
      : locale === "en"
        ? `${selectedList.length}${question.maxSelections ? ` / ${question.maxSelections}` : ""} selected`
        : question.maxSelections
          ? `${selectedList.length} / ${question.maxSelections} sélectionné${selectedList.length > 1 ? "s" : ""}`
          : `${selectedList.length} sélectionné${selectedList.length > 1 ? "s" : ""}`;

  const maxLabel =
    locale === "ar"
      ? "تم الوصول إلى الحد الأقصى — قم بإلغاء التحديد للتغيير."
      : locale === "en"
        ? "Maximum reached — uncheck to change."
        : "Maximum atteint — désélectionne pour changer.";

  return (
    <div dir={dir}>
      <div
        role="group"
        aria-labelledby={`q-${question.id}`}
        className="qe-spotlight-group"
      >
        {question.options?.map((opt) => {
          const selected = selectedList.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              role="checkbox"
              aria-checked={selected}
              onClick={() => {
                if (selected) {
                  onChange(selectedList.filter((v) => v !== opt.value));
                } else if (!atMax) {
                  onChange([...selectedList, opt.value]);
                }
              }}
              className={optionClasses(selected, value !== undefined && value !== null)}
            >
              <span
                aria-hidden
                className={[
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                  selected
                    ? "border-orange-500 bg-orange-500 text-stone-950"
                    : "border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900",
                ].join(" ")}
              >
                {selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
              {opt.emoji && <span className="text-xl shrink-0" aria-hidden>{opt.emoji}</span>}
              <span className="font-display text-lg font-bold leading-snug">{opt.label}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs text-stone-500 dark:text-stone-400">{countLabel}</p>
        {atMax && <p className="text-xs font-medium text-amber-700 dark:text-amber-400">{maxLabel}</p>}
      </div>
      {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}
    </div>
  );
}
