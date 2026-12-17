/**
 * Rafi9i — One focused question per screen.
 * Space assessment (rafi9i-space AssessmentPage): lettered ruled
 * option rows — ink when chosen (orange in dark), the rest recede —
 * and, for scale questions, a slider with a value bubble over
 * numbered pills. Presentation only; answer logic lives in
 * AssessmentFlow / the callbacks below.
 */
"use client";

import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import type { AssessmentQuestion } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

export interface QuestionCardProps {
  question: AssessmentQuestion;
  value: unknown;
  error?: string;
  onChange: (value: unknown) => void;
}

/** Space rf-option row: ruled, lettered, ink selected, others recede. */
function optionClasses(selected: boolean, recede: boolean): string {
  return [
    "flex w-full cursor-pointer items-center gap-4 px-4 py-5 text-start active:scale-[0.99]",
    "[transition:background-color_.16s_ease,color_.16s_ease,padding_.2s_cubic-bezier(0.23,1,0.32,1),transform_.14s_cubic-bezier(0.23,1,0.32,1),opacity_.25s_ease]",
    "motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500",
    // Space rf-option: indent on hover, fine pointers only, unselected only.
    selected ? "" : "[@media(hover:hover)_and_(pointer:fine)]:hover:ps-[1.4rem]",
    recede ? "opacity-65" : "",
    selected
      ? "bg-[#111613] text-[#f5f6f3] dark:bg-orange-500 dark:text-[#0e130f]"
      : "text-[#333b31] hover:bg-orange-50 dark:text-[#dde1d8] dark:hover:bg-[#263126]",
  ].join(" ");
}

function LetterBadge({ index, selected }: { index: number; selected: boolean }) {
  return (
    <span
      aria-hidden
      className={`font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-extrabold ${
        selected
          ? "border-orange-400 text-orange-400 dark:border-[#0e130f] dark:text-[#0e130f]"
          : "border-[#7d8a72] text-[#5b6654] dark:border-[#4f6049] dark:text-[#a9b59e]"
      }`}
    >
      {String.fromCharCode(65 + index)}
    </span>
  );
}

export default function QuestionCard({ question, value, error, onChange }: QuestionCardProps) {
  const { locale, dir } = useI18n();
  const { type } = question;
  const pick = (fr: string, en: string, ar: string) =>
    locale === "ar" ? ar : locale === "en" ? en : fr;

  /* ---------------- Scale (slider + bubble + pills) ---------------- */
  if (type === "scale" && question.scale) {
    const { min, max, minLabel, maxLabel } = question.scale;
    const current = typeof value === "number" ? value : undefined;
    const shown = current ?? Math.round((min + max) / 2);
    const fill = max > min ? ((shown - min) / (max - min)) * 100 : 0;
    const scaleValues = Array.from({ length: max - min + 1 }, (_, i) => min + i);
    return (
      <div dir={dir}>
        <div className="px-1" dir="ltr">
          <div className="relative pt-8">
            <span
              aria-hidden
              className="absolute -top-[0.4rem] flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-[#111613] text-base font-extrabold text-orange-400 [transition:left_.2s_cubic-bezier(0.23,1,0.32,1),opacity_.18s_ease] motion-reduce:transition-none dark:bg-orange-500 dark:text-[#1d271e]"
              style={{
                left: `calc((100% - 2.1rem) * ${max > min ? (shown - min) / (max - min) : 0} + 1.05rem)`,
                opacity: current !== undefined ? 1 : 0.35,
              }}
            >
              {current ?? "?"}
            </span>
            <input
              type="range"
              min={min}
              max={max}
              step={1}
              aria-label={question.question}
              value={shown}
              onChange={(e) => onChange(Number(e.target.value))}
              className={[
                "h-11 w-full cursor-pointer appearance-none bg-transparent",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500",
                "[&::-webkit-slider-runnable-track]:h-[0.4rem] [&::-webkit-slider-runnable-track]:rounded-full",
                "[&::-webkit-slider-runnable-track]:bg-[linear-gradient(90deg,#e85a17_var(--fill,0%),rgb(125_138_114/0.35)_var(--fill,0%))]",
                "dark:[&::-webkit-slider-runnable-track]:bg-[linear-gradient(90deg,#f2762e_var(--fill,0%),rgb(100_117_90/0.35)_var(--fill,0%))]",
                "[&::-webkit-slider-thumb]:h-[1.9rem] [&::-webkit-slider-thumb]:w-[1.9rem] [&::-webkit-slider-thumb]:appearance-none",
                "[&::-webkit-slider-thumb]:-mt-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px]",
                "[&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[#111613]",
                "[&::-webkit-slider-thumb]:shadow-[0_14px_34px_-16px_rgb(17_22_19/0.45)]",
                "dark:[&::-webkit-slider-thumb]:border-[#18201a] dark:[&::-webkit-slider-thumb]:bg-orange-400",
                "[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-[160ms] active:[&::-webkit-slider-thumb]:scale-110 motion-reduce:[&::-webkit-slider-thumb]:transition-none",
                "[&::-moz-range-track]:h-[0.4rem] [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[rgb(125_138_114/0.35)] dark:[&::-moz-range-track]:bg-[rgb(100_117_90/0.35)]",
                "[&::-moz-range-progress]:h-[0.4rem] [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-orange-500 dark:[&::-moz-range-progress]:bg-orange-400",
                "[&::-moz-range-thumb]:h-[1.6rem] [&::-moz-range-thumb]:w-[1.6rem] [&::-moz-range-thumb]:rounded-full",
                "[&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-[#111613]",
                "dark:[&::-moz-range-thumb]:border-[#18201a] dark:[&::-moz-range-thumb]:bg-orange-400",
                "[&::-moz-range-thumb]:transition-transform [&::-moz-range-thumb]:duration-[160ms] active:[&::-moz-range-thumb]:scale-110 motion-reduce:[&::-moz-range-thumb]:transition-none",
              ].join(" ")}
              style={{ "--fill": `${fill}%` } as CSSProperties}
            />
          </div>
          <div className="mt-1 flex justify-between" role="radiogroup" aria-labelledby={`q-${question.id}`}>
            {scaleValues.map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={current === n}
                aria-label={String(n)}
                onClick={() => onChange(n)}
                className={`qe-press flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-base font-extrabold tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                  current === n
                    ? "qe-mood-happy bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300"
                    : "text-[#5b6654] hover:bg-orange-50 hover:text-orange-600 dark:text-[#a9b59e] dark:hover:bg-[#263126]"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <div
            className="mt-2 flex justify-between text-xs font-semibold text-[#5b6654] dark:text-[#a9b59e]"
            dir={dir}
          >
            <span>{minLabel}</span>
            <span>{maxLabel}</span>
          </div>
        </div>
        {error && (
          <p className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  /* ---------------- Single / multi: lettered ruled rows ---------------- */
  const selectedList = Array.isArray(value) ? (value as string[]) : [];
  const answered =
    type === "multi" ? selectedList.length > 0 : value !== undefined && value !== "";
  const atMax =
    type === "multi" &&
    question.maxSelections !== undefined &&
    selectedList.length >= question.maxSelections;

  return (
    <div dir={dir}>
      <ul
        role={type === "multi" ? "group" : "radiogroup"}
        aria-labelledby={`q-${question.id}`}
        className="border-t border-[#bcc7ae] dark:border-[#4f6049]"
      >
        {question.options?.map((opt, oi) => {
          const selected =
            type === "multi" ? selectedList.includes(opt.value) : value === opt.value;
          const recede = !selected && (atMax || (type === "single" && answered));
          return (
            <li
              key={opt.value}
              className="qe-rise border-b border-[#bcc7ae] dark:border-[#4f6049]"
              style={{ "--d": `${oi * 0.04}s` } as CSSProperties}
            >
              <button
                type="button"
                role={type === "multi" ? "checkbox" : "radio"}
                aria-checked={selected}
                aria-disabled={recede && atMax ? true : undefined}
                data-selected={selected}
                onClick={() => {
                  if (type === "multi") {
                    if (selected) onChange(selectedList.filter((v) => v !== opt.value));
                    else if (!atMax) onChange([...selectedList, opt.value]);
                  } else {
                    onChange(opt.value);
                  }
                }}
                className={optionClasses(selected, recede)}
              >
                <LetterBadge index={oi} selected={selected} />
                {opt.emoji && (
                  <span className="text-xl" aria-hidden>
                    {opt.emoji}
                  </span>
                )}
                <span className="flex-1 text-base font-bold">{opt.label}</span>
                {selected && (
                  <Check className="qe-mood-happy h-5 w-5 shrink-0" strokeWidth={3} aria-hidden />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {type === "multi" && question.maxSelections && (
        <p className="mt-5 text-sm font-extrabold text-[#5b6654] dark:text-[#a9b59e]" role="status">
          <span className="font-display text-orange-600 dark:text-orange-400">
            {selectedList.length}/{question.maxSelections}
          </span>{" "}
          {pick(
            "choix — moins tu hésites, plus ton profil est net.",
            "choices — fewer, sharper picks make a clearer profile.",
            "اختيارات — كلما قلّ التردد، اتضح ملفك.",
          )}
        </p>
      )}
      {error && (
        <p className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
