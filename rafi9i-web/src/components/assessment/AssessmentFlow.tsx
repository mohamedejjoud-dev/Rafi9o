/**
 * Rafi9i — Assessment flow orchestrator (Developer 2)
 * -----------------------------------------------------
 * Shared engine for the basic (12 questions) and advanced (10 questions)
 * assessments: intro → one question per screen → review → submission.
 *
 * - React Hook Form holds session state; Zustand persists draft answers
 *   so navigating backward/away never loses data.
 * - Zod validates the full payload before submission.
 * - Loading + error + demo-fallback states are built-in.
 */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, PawPrint, RotateCcw } from "lucide-react";
import { useForm } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import FoxGuide from "@/components/fox/FoxGuide";
import QuestionCard from "@/components/assessment/QuestionCard";
import ReviewSummary from "@/components/assessment/ReviewSummary";
import ErrorState from "@/components/shared/ErrorState";
import PageLoader from "@/components/shared/PageLoader";
import DemoBadge from "@/components/shared/DemoBadge";
import BackButton from "@/components/shared/BackButton";
import { RF } from "@/components/design/space";
import RafiLogo from "@/components/ui/RafiLogo";
import { useAssessmentStore } from "@/lib/assessment-store";
import type { AssessmentQuestion } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

type FlowPhase = "intro" | "questions" | "review" | "submitting" | "error";

interface ZodLike {
  safeParse: (
    v: unknown
  ) => { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } };
}

/** Question slide: enters from the reading direction, leaves the other way. */
const QUESTION_SLIDE = {
  enter: (dir: number) => ({ opacity: 0, x: 18 * dir }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: -18 * dir }),
};

/** Animated counter, space AnimatedNumber (650ms ease-out-expo). */
function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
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

export interface AssessmentFlowProps {
  variant: "basic" | "advanced";
  title: string;
  introMessage: string;
  loadingMessage: string;
  questions: AssessmentQuestion[];
  schema: ZodLike;
  submit: (answers: Record<string, unknown>) => unknown;
  demoSubmit: (answers: Record<string, unknown>) => unknown;
  successRoute: string;
  onSubmitted?: () => void;
}

const SUBMIT_MESSAGES_MAP: Record<string, string[]> = {
  ar: [
    "يقوم رافي بتحليل إجاباتك…",
    "مقارنة مع الشعب والمدارس العليا بالمغرب…",
    "حساب نسب التوافق لملفك…",
    "صياغة التوصيات المخصصة…",
  ],
  en: [
    "Rafi is analyzing your answers…",
    "Comparing with Moroccan universities…",
    "Calculating compatibility scores…",
    "Drafting your personalized recommendations…",
  ],
  fr: [
    "Rafi analyse tes réponses…",
    "Comparaison avec les filières marocaines…",
    "Calcul de tes scores de compatibilité…",
    "Rédaction de tes recommandations…",
  ],
};

export default function AssessmentFlow({
  variant,
  title,
  introMessage,
  loadingMessage,
  questions,
  schema,
  submit,
  demoSubmit,
  successRoute,
  onSubmitted,
}: AssessmentFlowProps) {
  const router = useRouter();
  // Select only what this component needs so unrelated store updates
  // (favorites, challenges) don't re-render the whole quiz.
  const setDraftAnswer = useAssessmentStore((s) => (variant === "basic" ? s.setBasicAnswer : s.setAdvancedAnswer));
  const resetDraft = useAssessmentStore((s) => (variant === "basic" ? s.resetBasic : s.resetAdvanced));
  const setProgress = useAssessmentStore((s) => s.setProgress);
  const { t, locale, dir } = useI18n();

  const [hydrated, setHydrated] = useState(false);
  const [phase, setPhase] = useState<FlowPhase>("intro");
  const [step, setStep] = useState(0);
  const [stepError, setStepError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string>("");
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [resumed, setResumed] = useState(false);
  /* Furthest question reached: its paws stay tappable to revisit
     (space maxIndex), even after stepping back. */
  const [maxStep, setMaxStep] = useState(0);
  const [confirmRestart, setConfirmRestart] = useState(false);

  const form = useForm<Record<string, unknown>>({ defaultValues: {} });
  /* Hydrate draft answers and the saved position once on mount (client-only
     storage), so a refresh resumes at the same question. */
  useEffect(() => {
    const state = useAssessmentStore.getState();
    const answers = variant === "basic" ? state.basic : state.advanced;
    form.reset({ ...answers });
    const saved = state.progress[variant];
    if (saved && Object.keys(answers).length > 0 && questions.length > 0) {
      const restored = Math.min(Math.max(saved.step, 0), questions.length - 1);
      setStep(restored);
      setMaxStep(restored);
      setPhase(saved.phase);
      setResumed(true);
    }
    setHydrated(true);
  }, [variant]);

  /* Remember the position while answering. */
  useEffect(() => {
    if (!hydrated) return;
    if (phase === "questions" || phase === "review") setProgress(variant, { step, phase });
  }, [hydrated, phase, step, variant, setProgress]);

  const submitMessages = SUBMIT_MESSAGES_MAP[locale] || SUBMIT_MESSAGES_MAP.fr;

  /* Rotate loading messages during result generation. */
  useEffect(() => {
    if (phase !== "submitting") return;
    const timer = setInterval(() => setLoadingMsgIndex((i) => (i + 1) % submitMessages.length), 1400);
    return () => clearInterval(timer);
  }, [phase, submitMessages.length]);

  const total = questions.length;
  const currentQuestion: AssessmentQuestion | undefined = questions[step];

  /* Single-choice and scale answers advance on their own after a short pause
     so the student sees the selection; multi-select questions keep "Next". */
  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelAutoAdvance = useCallback(() => {
    if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    autoAdvanceTimer.current = null;
  }, []);
  useEffect(() => cancelAutoAdvance, [cancelAutoAdvance]);

  const handleChange = useCallback(
    (question: AssessmentQuestion, value: unknown) => {
      form.setValue(question.id, value);
      setDraftAnswer(question.id as never, value);
      setStepError(undefined);

      if (question.type === "multi" || value === undefined || value === "") return;
      const answeredIndex = questions.findIndex((q) => q.id === question.id);
      cancelAutoAdvance();
      autoAdvanceTimer.current = setTimeout(() => {
        autoAdvanceTimer.current = null;
        setDirection(1);
        if (answeredIndex >= questions.length - 1) {
          setPhase("review");
        } else {
          setMaxStep((m) => Math.max(m, answeredIndex + 1));
          setStep(answeredIndex + 1);
        }
      }, 350);
    },
    [form, setDraftAnswer, questions, cancelAutoAdvance]
  );

  const validateCurrent = useCallback((): boolean => {
    if (!currentQuestion) return true;
    const value = form.getValues(currentQuestion.id);
    const missing =
      currentQuestion.type === "multi"
        ? !Array.isArray(value) || value.length === 0
        : value === undefined || value === "";
    if (missing) {
      const err =
        currentQuestion.type === "multi"
          ? locale === "ar"
            ? "اختر خياراً واحداً على الأقل للمتابعة."
            : locale === "en"
                ? "Select at least one option to continue."
                : "Sélectionne au moins une option pour continuer."
          : locale === "ar"
            ? "اختر إجابة للمتابعة."
            : locale === "en"
                ? "Choose an answer to continue."
                : "Choisis une réponse pour continuer.";
      setStepError(err);
      return false;
    }
    return true;
  }, [currentQuestion, form, locale]);

  const goNext = useCallback(() => {
    cancelAutoAdvance();
    if (!validateCurrent()) return;
    setStepError(undefined);
    setDirection(1);
    if (step < total - 1) {
      setMaxStep((m) => Math.max(m, step + 1));
      setStep(step + 1);
    } else {
      setPhase("review");
    }
  }, [step, total, validateCurrent, cancelAutoAdvance]);

  const goBack = useCallback(() => {
    cancelAutoAdvance();
    setStepError(undefined);
    setDirection(-1);
    setResumed(false);
    if (step > 0) setStep(step - 1);
    else setPhase("intro");
  }, [step, cancelAutoAdvance]);

  /* "Restart quiz": clear answers and the saved position. Questions are not
     re-fetched: they are a fixed catalog already loaded for this session. */
  const restart = useCallback(() => {
    cancelAutoAdvance();
    resetDraft();
    form.reset({});
    setStep(0);
    setMaxStep(0);
    setDirection(1);
    setStepError(undefined);
    setResumed(false);
    setConfirmRestart(false);
    setPhase("intro");
  }, [cancelAutoAdvance, resetDraft, form]);

  const doSubmit = useCallback(
    async (values: Record<string, unknown>) => {
      setPhase("submitting");
      setSubmitError("");
      try {
        await submit(values);
        onSubmitted?.();
        router.push(successRoute);
      } catch (error) {
        setSubmitError(
          error instanceof Error
            ? error.message
            : locale === "ar"
              ? "تعذر توليد النتيجة حالياً."
              : locale === "en"
                  ? "Unable to generate your result right now."
                  : "Impossible de générer ton résultat pour le moment."
        );
        setPhase("error");
      }
    },
    [submit, onSubmitted, router, successRoute, locale]
  );

  const confirmSubmit = useCallback(() => {
    const values = form.getValues();
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      const firstIssue = parsed.error?.issues?.[0];
      const field = firstIssue ? String(firstIssue.path[0] ?? "") : "";
      const idx = questions.findIndex((q) => q.id === field);
      if (idx >= 0) setStep(idx);
      setStepError(
        firstIssue?.message ??
          (locale === "ar"
            ? "يرجى الإجابة على جميع الأسئلة قبل المتابعة."
            : locale === "en"
                ? "Complete all questions before proceeding."
                : "Complète toutes les questions avant de continuer.")
      );
      setPhase("questions");
      return;
    }
    void doSubmit(values);
  }, [form, schema, questions, doSubmit, locale]);

  const demoFallback = useCallback(() => {
    void (async () => {
      setPhase("submitting");
      try {
        await demoSubmit(form.getValues());
        onSubmitted?.();
        router.push(successRoute);
      } catch {
        setSubmitError(
          locale === "ar"
            ? "الوضع التجريبي غير متاح أيضاً حالياً."
            : locale === "en"
                ? "Demo mode is also currently unavailable."
                : "Le mode démo est également indisponible pour le moment."
        );
        setPhase("error");
      }
    })();
  }, [demoSubmit, form, onSubmitted, router, successRoute, locale]);

  if (!hydrated) {
    const loaderMsg =
      locale === "ar"
        ? "رافي يسترجع مسودتك…"
        : locale === "en"
            ? "Rafi is retrieving your draft…"
            : "Rafi récupère ton brouillon…";
    return <PageLoader message={loaderMsg} />;
  }

  /* ---------------------------- Intro ---------------------------- */
  if (phase === "intro") {
    const startText =
      locale === "ar" ? "ابدأ الآن" : locale === "en" ? "Start" : "Commencer";
    const introDesc =
      locale === "ar"
        ? `${total} أسئلة · حوالي 10 دقائق · تُحفظ إجاباتك تلقائياً. يمكنك مراجعة الملخص قبل تأكيد النتائج.`
        : locale === "en"
            ? `${total} questions · approx. 10 minutes · answers saved automatically. You can review your summary before finalizing.`
            : `${total} questions · environ 10 minutes · tes réponses sont sauvegardées automatiquement. Tu pourras vérifier un récapitulatif avant de générer ton résultat.`;

    const point1 =
      locale === "ar"
        ? "سؤال واحد في كل شاشة بدون ضغط."
        : locale === "en"
            ? "One question at a time, stress-free."
            : "Une question à la fois, sans pression.";

    const point2 =
      locale === "ar"
        ? "أجب بعفوية: لا توجد إجابات خاطئة."
        : locale === "en"
            ? "Answer spontaneously: there are no wrong answers."
            : "Réponds spontanément : il n'y a pas de mauvaise réponse.";

    const point3 =
      locale === "ar"
        ? "رافي يستنتج الشعب ونقاط قوتك الأنسب."
        : locale === "en"
            ? "Rafi deduces your best-fit fields and strengths."
            : "Rafi en déduit tes filières et forces prioritaires.";

    return (
      <div className="qe-rise pb-28 pt-4 text-center sm:pt-8" dir={dir}>
        <div className="flex justify-center">
          <DemoBadge />
        </div>
        <span className="qe-mood-happy mt-6 inline-flex" aria-hidden>
          <RafiLogo iconOnly size={112} className="h-28 w-28" />
        </span>
        <h1 className={`${RF.h2} mt-6 text-foreground`}>{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">{introMessage}</p>
        <p className={`${RF.small} mx-auto mt-3 max-w-md text-muted-foreground`}>{introDesc}</p>
        <ul className={`mx-auto mt-10 max-w-md border-t ${RF.hairline} text-start`}>
          {[point1, point2, point3].map((point, i) => (
            <li
              key={point}
              className={`flex items-baseline gap-4 border-b ${RF.hairline} py-4 text-sm font-semibold text-[#414c3d] dark:text-[#c9d2c0]`}
            >
              <span
                className="font-display w-8 shrink-0 text-sm font-extrabold tabular-nums text-orange-600 dark:text-orange-400"
                aria-hidden
              >
                0{i + 1}
              </span>
              {point}
            </li>
          ))}
        </ul>
        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
          <button
            type="button"
            onClick={() => setPhase("questions")}
            className={`${RF.btnStd} ${RF.btnInk}`}
          >
            {startText}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
          </button>
          <BackButton />
        </div>
      </div>
    );
  }

  /* -------------------------- Review ----------------------------- */
  if (phase === "review") {
    return (
      <ReviewSummary
        questions={questions}
        values={form.getValues()}
        onEdit={(index) => {
          setStep(index);
          setPhase("questions");
        }}
        onBack={() => {
          setStep(total - 1);
          setPhase("questions");
        }}
        onConfirm={confirmSubmit}
        submitting={false}
      />
    );
  }

  /* ------------------------ Submitting --------------------------- */
  if (phase === "submitting") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center" role="status" aria-live="polite" dir={dir}>
        <FoxGuide stage="assessment" mood="thinking" message={submitMessages[loadingMsgIndex]} />
        <p className="mt-6 text-sm text-muted-foreground">{loadingMessage}</p>
        <div className="mt-4 h-1.5 w-56 overflow-hidden rounded-full bg-[#d8ded0] dark:bg-[#263126]">
          <motion.div
            className="h-full w-1/3 rounded-full bg-orange-500"
            animate={{ x: ["-100%", "300%"] }}
            transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
          />
        </div>
      </div>
    );
  }

  /* -------------------------- Error ------------------------------ */
  if (phase === "error") {
    const errorSuffix =
      locale === "ar"
        ? "تم حفظ تقدمك — لم تفقد أي بيانات."
        : locale === "en"
            ? "Your progress is saved — nothing is lost."
            : "Ta progression est sauvegardée — rien n'est perdu.";
    return (
      <div className="py-10" dir={dir}>
        <ErrorState
          description={`${submitError} ${errorSuffix}`}
          onRetry={() => confirmSubmit()}
          onDemoFallback={demoFallback}
        />
      </div>
    );
  }

  /* ------------------------- Questions --------------------------- */
  /* Space AssessmentPage header copy, exact FR/EN/AR. */
  const pick = (fr: string, en: string, ar: string) =>
    locale === "ar" ? ar : locale === "en" ? en : fr;
  const questionNumLabel = pick(
    `Question ${step + 1} sur ${total}`,
    `Question ${step + 1} of ${total}`,
    `السؤال ${step + 1} من ${total}`,
  );
  const multiHint =
    currentQuestion?.type === "multi" && currentQuestion.maxSelections
      ? ` · ${pick(
          `jusqu'à ${currentQuestion.maxSelections} choix`,
          `up to ${currentQuestion.maxSelections} choices`,
          `حتى ${currentQuestion.maxSelections} اختيارات`,
        )}`
      : "";
  const currentValue = currentQuestion ? form.watch(currentQuestion.id) : undefined;
  const answered =
    currentQuestion?.type === "multi"
      ? Array.isArray(currentValue) && currentValue.length > 0
      : currentValue !== undefined && currentValue !== "";
  const trailPct = total > 1 ? (step / (total - 1)) * 100 : 0;

  return (
    <div dir={dir}>
      <div className="flex items-center justify-between gap-2">
        <DemoBadge />
        <button
          type="button"
          onClick={() => setConfirmRestart(true)}
          className="qe-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-extrabold text-[#5b6654] transition-colors duration-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:text-[#a9b59e] dark:hover:text-orange-300"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden />
          {t("asm.restart")}
        </button>
      </div>
      {resumed && (
        <p className="mt-2 text-xs font-semibold text-[#4c8067] dark:text-[#77a58b]" role="status">
          {t("asm.resumed")}
        </p>
      )}

      {/* Space header: mascot reaction, title, question count, % */}
      <div className="mt-4 flex items-center gap-4">
        <span
          key={`${step}-${answered}`}
          className={`${answered ? "qe-mood-happy" : ""} inline-flex shrink-0`}
          aria-hidden
        >
          <RafiLogo iconOnly size={56} className="h-14 w-14" />
        </span>
        <div className="min-w-0">
          <h1 className={`${RF.h3} text-foreground`}>{title}</h1>
          <p className="mt-0.5 text-sm font-semibold text-[#5b6654] dark:text-[#a9b59e]" aria-live="polite">
            {questionNumLabel}
            {multiHint}
          </p>
        </div>
        <span className="font-display ms-auto text-2xl font-extrabold text-orange-600 dark:text-orange-400">
          <AnimatedNumber value={Math.round(((step + 1) / Math.max(1, total)) * 100)} suffix="%" />
        </span>
      </div>

      {/* Paw trail: fox rides the line, reached paws revisit */}
      <div className="relative mt-10">
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 z-[2] -translate-x-1/2 -translate-y-[118%] transition-[left] duration-500 [transition-timing-function:cubic-bezier(0.34,1.25,0.64,1)] rtl:translate-x-1/2"
          style={{ left: `${dir === "rtl" ? 100 - trailPct : trailPct}%` }}
        >
          <span key={step} className="qe-mood-happy inline-flex">
            <RafiLogo iconOnly size={34} className="h-[34px] w-[34px]" />
          </span>
        </span>
        <div
          className={`flex items-center justify-between border-y ${RF.hairline} py-3`}
          role="progressbar"
          aria-valuenow={step + 1}
          aria-valuemin={1}
          aria-valuemax={total}
          aria-label={questionNumLabel}
        >
          {questions.map((q, i) => (
            <button
              key={q.id}
              type="button"
              disabled={i > maxStep}
              onClick={() => {
                cancelAutoAdvance();
                setStepError(undefined);
                setDirection(i < step ? -1 : 1);
                setStep(i);
              }}
              aria-label={pick(`Question ${i + 1}`, `Question ${i + 1}`, `السؤال ${i + 1}`)}
              aria-current={i === step ? "step" : undefined}
              className={`flex h-8 w-6 shrink-0 items-center justify-center transition-transform duration-300 [transition-timing-function:cubic-bezier(0.34,1.25,0.64,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 sm:w-8 ${
                i <= maxStep ? "cursor-pointer hover:scale-[1.3] active:scale-105" : "cursor-default"
              }`}
            >
              <PawPrint
                aria-hidden
                className={`h-4 w-4 transition-all duration-300 sm:h-5 sm:w-5 ${
                  i % 2 ? "rotate-12" : "-rotate-12"
                } ${
                  i < step
                    ? "text-[#4c8067] dark:text-[#77a58b]"
                    : i === step
                      ? "scale-150 text-orange-600 dark:text-orange-400"
                      : "text-[#d8ded0] dark:text-[#263126]"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false} custom={direction * (dir === "rtl" ? -1 : 1)}>
        {currentQuestion && (
          <motion.div
            key={currentQuestion.id}
            custom={direction * (dir === "rtl" ? -1 : 1)}
            variants={QUESTION_SLIDE}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            className="mt-12"
          >
            <h2 id={`q-${currentQuestion.id}`} className={`${RF.h2} text-foreground`}>
              {currentQuestion.question}
            </h2>
            {currentQuestion.helper && (
              <p className={`${RF.lead} mt-4 text-muted-foreground`}>{currentQuestion.helper}</p>
            )}
            <div className={currentQuestion.type === "scale" ? "mt-12" : "mt-10"}>
              <QuestionCard
                question={currentQuestion}
                value={currentValue}
                error={stepError}
                onChange={(v) => handleChange(currentQuestion, v)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fitts: sticky thumb action bar, Next pulses once armed */}
      <div className="sticky bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-20 mt-10 flex items-center justify-between gap-4 rounded-full border border-[var(--qe-hairline)] bg-[#f5f6f3]/85 px-3 py-2.5 backdrop-blur-md dark:bg-[#1d271e]/85">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold text-[#5b6654] transition-colors duration-200 hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 dark:text-[#a9b59e] dark:hover:text-orange-300"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
          {t("common.back")}
        </button>
        <button
          type="button"
          disabled={!answered}
          onClick={goNext}
          className={`${RF.btnStd} ${RF.btnOrange} min-w-40 disabled:cursor-not-allowed disabled:opacity-60 ${
            answered ? "qe-pulse-confirm" : ""
          }`}
        >
          {step === total - 1
            ? pick("Voir le récapitulatif", "Review Summary", "عرض الملخص")
            : pick("Suivant", "Next", "التالي")}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
        </button>
      </div>
      <p className="mt-10 text-center text-xs leading-relaxed text-[#5b6654] dark:text-[#a9b59e]">
        {t("footer.disclaimer")}
      </p>

      <AlertDialog open={confirmRestart} onOpenChange={setConfirmRestart}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("asm.restart.title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("asm.restart.text")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("asm.restart.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={restart}>{t("asm.restart.ok")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
