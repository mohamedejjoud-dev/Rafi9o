/**
 * Rafi9i — Review screen before final submission.
 * Web-only phase (the space goes straight to results), styled in the
 * space system: celebrate mascot + rf-h2 header, ruled answer rows
 * with orange numerals, sticky thumb action bar.
 */
"use client";

import { ArrowLeft, ArrowRight, PencilLine } from "lucide-react";
import { RF } from "@/components/design/space";
import RafiLogo from "@/components/ui/RafiLogo";
import { optionLabel, questionLabel } from "@/lib/mocks";
import type { AssessmentQuestion } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

export interface ReviewSummaryProps {
  questions: AssessmentQuestion[];
  values: Record<string, unknown>;
  onEdit: (index: number) => void;
  /** Return to the last question. */
  onBack: () => void;
  onConfirm: () => void;
  submitting: boolean;
}

export default function ReviewSummary({
  questions,
  values,
  onEdit,
  onBack,
  onConfirm,
  submitting,
}: ReviewSummaryProps) {
  const { t, locale, dir } = useI18n();
  const pick = (fr: string, en: string, ar: string) =>
    locale === "ar" ? ar : locale === "en" ? en : fr;

  const guideMsg = pick(
    "Voici tes réponses ! Vérifie-les une dernière fois, puis Rafi prépare ton analyse personnalisée.",
    "Here are your answers! Check them one last time, then Rafi will generate your personalized analysis.",
    "ها هي إجاباتك! راجعها للمرة الأخيرة، ثم يقوم رافي بإعداد تحليلك المخصص.",
  );
  const headerTitle = pick(
    "Récapitulatif de tes réponses",
    "Summary of your answers",
    "ملخص إجاباتك",
  );
  const countSubtitle = pick(
    `${questions.length} réponses enregistrées — tu peux modifier n'importe quelle question.`,
    `${questions.length} answers saved — you can edit any question.`,
    `${questions.length} إجابة مسجلة — يمكنك تعديل أي سؤال.`,
  );
  const notAnsweredText = pick("Pas encore répondu", "Not answered yet", "لم تتم الإجابة بعد");
  const editText = pick("Modifier", "Edit", "تعديل");
  const backText = t("common.back");
  const confirmText = submitting
    ? pick("Génération en cours…", "Generating results…", "جارٍ التوليد…")
    : pick(
        "Confirmer et générer mon résultat",
        "Confirm and generate results",
        "تأكيد وتوليد النتيجة",
      );

  return (
    <div dir={dir}>
      <div className="qe-rise grid items-end gap-6 sm:grid-cols-[6rem_1fr] lg:gap-12">
        <span className="qe-mood-celebrate inline-flex" aria-hidden>
          <RafiLogo iconOnly size={96} className="h-24 w-24" />
        </span>
        <div className="min-w-0">
          <h1 className={`${RF.h2} text-foreground`}>{headerTitle}</h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-[#414c3d] dark:text-[#c9d2c0]">
            {guideMsg}
          </p>
          <p className="mt-2 text-sm font-semibold text-[#5b6654] dark:text-[#a9b59e]">
            {countSubtitle}
          </p>
        </div>
      </div>

      <ul className={`mt-12 border-t border-[#bcc7ae] dark:border-[#4f6049]`}>
        {questions.map((q, index) => {
          const v = values[q.id];
          const labels = Array.isArray(v)
            ? (v as string[]).map((x) => optionLabel(questions, q.id, x))
            : typeof v === "number"
              ? [`${v} / 5`]
              : v
                ? [optionLabel(questions, q.id, String(v))]
                : [];
          return (
            <li
              key={q.id}
              className={`flex items-start gap-4 border-b border-[#bcc7ae] dark:border-[#4f6049] py-5 sm:gap-6`}
            >
              <span
                className="font-display w-8 shrink-0 pt-0.5 text-sm font-extrabold tabular-nums text-orange-600 dark:text-orange-400"
                aria-hidden
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-foreground">{questionLabel(questions, q.id)}</p>
                {labels.length === 0 ? (
                  <p className="mt-1 text-sm italic text-[#5b6654] dark:text-[#a9b59e]">{notAnsweredText}</p>
                ) : (
                  <p className="mt-1 text-sm leading-relaxed text-[#414c3d] dark:text-[#c9d2c0]">
                    {labels.join(" · ")}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onEdit(index)}
                aria-label={`${editText} ${index + 1}`}
                className="qe-press inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-extrabold text-foreground transition-colors duration-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:hover:text-orange-300"
              >
                <span className="border-b-2 border-orange-500 pb-0.5">{editText}</span>
                <PencilLine className="h-3.5 w-3.5" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="sticky bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-20 mt-10 flex flex-col-reverse gap-2 rounded-[2rem] border border-[#bcc7ae] bg-[#f5f6f3]/85 px-3 py-2.5 backdrop-blur-md dark:border-[#4f6049] dark:bg-[#1d271e]/85 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:rounded-full">
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="inline-flex min-h-12 cursor-pointer items-center gap-2 self-start rounded-full px-4 py-2 text-sm font-extrabold text-[#414c3d] transition-colors duration-200 hover:text-orange-700 disabled:cursor-not-allowed disabled:opacity-60 dark:text-[#c9d2c0] dark:hover:text-orange-300 sm:self-auto"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
          {backText}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={submitting}
          className={`group ${RF.btnStd} qe-pulse-confirm w-full cursor-pointer bg-orange-500 text-[#0b0f0d] enabled:hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-40`}
        >
          {confirmText}
          <ArrowRight
            className="h-4 w-4 shrink-0 transition-transform duration-[180ms] group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px] rtl:group-hover:rotate-180"
            aria-hidden
          />
        </button>
      </div>
    </div>
  );
}
