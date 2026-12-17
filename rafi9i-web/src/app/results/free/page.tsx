/**
 * Rafi9i — Free result page (Developer 2)
 * Useful by design: 3 fields, real scores, primary explanation,
 * 3 strengths, 1 soft skill, 1 next action + Premium Preview CTA.
 */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import DemoBadge from "@/components/shared/DemoBadge";
import ErrorState from "@/components/shared/ErrorState";
import PageLoader from "@/components/shared/PageLoader";
import FieldMatchCard from "@/components/results/FieldMatchCard";
import StrengthsBadges from "@/components/results/StrengthsBadges";
import PremiumUpsell from "@/components/results/PremiumUpsell";
import SoftSkillCard from "@/components/results/SoftSkillCard";
import { RF } from "@/components/design/space";
import SectionTitle from "@/components/design/SectionTitle";
import PageContainer from "@/components/shared/PageContainer";
import RafiLogo from "@/components/ui/RafiLogo";
import { api, demoBackend } from "@/lib/api";
import { useRequireAuth } from "@/lib/auth-client";
import { useAssessmentStore } from "@/lib/assessment-store";
import { BASIC_QUESTIONS, optionLabel } from "@/lib/mocks";
import type { LatestResult, TrialStatus } from "@/lib/types";
import { useI18n, type Locale } from "@/lib/i18n";

/** Sentinel for failures without a server message; rendered as a translated fallback. */
const LOAD_FAILED = "__load_failed__";

const INTL_LOCALES: Record<Locale, string> = { fr: "fr-FR", en: "en-GB", ar: "ar-MA" };

export default function FreeResultPage() {
  const { session, loading } = useRequireAuth();
  const router = useRouter();
  const store = useAssessmentStore();
  const { t, locale } = useI18n();

  const [result, setResult] = useState<LatestResult | null>(null);
  const [trial, setTrial] = useState<TrialStatus | null>(null);
  const [error, setError] = useState<string>("");
  const [fetching, setFetching] = useState(true);

  const load = useCallback(() => {
    setFetching(true);
    setError("");
    Promise.all([api.results.latest(), api.trial.status()])
      .then(([latest, trialStatus]) => {
        setResult(latest);
        setTrial(trialStatus);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : LOAD_FAILED))
      .finally(() => setFetching(false));
  }, []);

  useEffect(() => {
    if (session) load();
  }, [session, load]);

  /* Already upgraded → send to the full result */
  useEffect(() => {
    if (result?.kind === "premium") router.replace("/results/premium");
  }, [result, router]);

  if (loading || !session) return <PageLoader message={t("asm.loadingSpace")} />;

  if (fetching) return <PageLoader message={t("asm.free.fetching")} />;

  if (error) {
    return (
      <main>
        <PageContainer className={RF.pagepad}>
        <ErrorState
          title={t("asm.free.unavailable")}
          description={t("asm.free.errorDesc", { error: error === LOAD_FAILED ? t("asm.free.loadError") : error })}
          onRetry={load}
          onDemoFallback={() => {
            setResult(demoBackend.getLatestResult());
            setTrial(demoBackend.getTrialStatus());
            setError("");
          }}
        />
        </PageContainer>
      </main>
    );
  }

  if (!result) {
    return (
      <main>
        <PageContainer className={`${RF.pagepad} text-center`}>
          <span className="qe-mood-thinking inline-flex" aria-hidden>
            <RafiLogo iconOnly size={112} className="h-28 w-28" />
          </span>
          <h1 className={`${RF.h2} mx-auto mt-6 max-w-xl text-foreground`}>
            {t("asm.free.empty")}
          </h1>
          <div className="mt-9 flex justify-center">
            <Link href="/assessment/basic" className={`${RF.btnStd} ${RF.btnInk}`}>
              {t("asm.free.startCta")}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
            </Link>
          </div>
        </PageContainer>
      </main>
    );
  }

  const { result: orientation } = result;
  const fallbackDemo = () => {
    const demo = demoBackend.getLatestResult();
    if (demo) setResult(demo);
  };

  const pick = (fr: string, en: string, ar: string) =>
    locale === "ar" ? ar : locale === "en" ? en : fr;
  const textAction =
    "group inline-flex min-h-11 items-center gap-2 py-2 text-sm font-extrabold text-foreground transition-colors duration-200 hover:text-orange-700 dark:hover:text-orange-300";

  return (
    <main>
      {/* Space rf-shell + rf-pagepad */}
      <PageContainer className={RF.pagepad}>
        {/* Space results header: celebrate mascot, status, rf-h1 */}
        <div className="qe-rise grid items-end gap-6 sm:grid-cols-[6rem_1fr] lg:gap-12">
          <span className="qe-mood-celebrate inline-flex" aria-hidden>
            <RafiLogo iconOnly size={96} className="h-24 w-24" />
          </span>
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-sm font-extrabold text-orange-700 dark:text-orange-300">
              <span className="h-2 w-2 rounded-full bg-orange-500" aria-hidden />
              {t("status.free")}
              <DemoBadge />
              {result.source === "fallback" && (
                <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
                  {t("asm.fallbackNotice")}
                </span>
              )}
            </p>
            <h1 className={`${RF.h1} mt-3 text-foreground`}>
              {pick(
                "Tes domaines qui te correspondent",
                "The fields that match you",
                "المجالات التي تناسبك",
              )}
              {`, ${session.user.name.split(" ")[0]}`}
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
              {pick(
                "Classés par affinité, à partir de tes réponses. Des pistes pour explorer, pas des verdicts.",
                "Ranked by affinity, from your answers. Paths to explore, not verdicts.",
                "مرتبة حسب التوافق انطلاقاً من إجاباتك. مسارات للاستكشاف، لا أحكام نهائية.",
              )}
            </p>
          </div>
        </div>

        {/* Profile summary — ruled block, meta as a quiet line */}
        <section className={`mt-14 border-t ${RF.hairline} pt-10`} aria-labelledby="profile-summary">
          <h2 id="profile-summary" className={`${RF.h3} text-foreground`}>
            {t("asm.free.profileTitle")}
          </h2>
          <p className={`${RF.body} mt-3 max-w-3xl text-muted-foreground`}>
            {orientation.profileSummary}
          </p>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm font-semibold text-[#5b6654] dark:text-[#a9b59e]">
            <span>{optionLabel(BASIC_QUESTIONS, "city", session.user.city ?? "") || t("asm.free.noCity")}</span>
            <span>{t("asm.free.answersAnalyzed", { n: 12 })}</span>
            <span>
              {t("asm.free.generatedOn", {
                date: new Date(result.generatedAt).toLocaleDateString(INTL_LOCALES[locale]),
              })}
            </span>
          </p>
        </section>

        {/* Top fields: ink color-stack panel, then ruled rows */}
        <section aria-labelledby="top-fields" className="mt-14">
          <h2 id="top-fields" className="sr-only">
            {t("asm.free.topFields")}
          </h2>
          {orientation.topFields.map((field, index) => (
            <FieldMatchCard
              key={field.id}
              field={field}
              index={index}
              primary={index === 0}
              detailed={index === 0}
              saved={store.savedFields.includes(field.id)}
              onToggleSave={() => store.toggleSavedField(field.id)}
            />
          ))}
          <p className="mt-4 text-xs text-muted-foreground">{t("asm.free.scoreNote")}</p>
        </section>

        {/* Strengths */}
        <section className="mt-16" aria-labelledby="strengths">
          <SectionTitle id="strengths" title={pick("Tes atouts", "Your strengths", "نقاط قوتك")} />
          <div className="mt-10">
            <StrengthsBadges strengths={orientation.strengths} />
          </div>
        </section>

        {/* Soft skill to improve (free: first priority only) */}
        {orientation.softSkillPriorities[0] && (
          <section className="mt-16" aria-labelledby="soft-skill">
            <SectionTitle
              id="soft-skill"
              title={pick(
                "Tes soft skills prioritaires",
                "Your priority soft skills",
                "مهاراتك الشخصية ذات الأولوية",
              )}
            />
            <div className="mt-12 grid gap-x-12 lg:grid-cols-3">
              <SoftSkillCard skill={orientation.softSkillPriorities[0]} />
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {t("asm.free.softLocked")}
            </p>
          </section>
        )}

        {/* Premium CTA — space ink panel */}
        <PremiumUpsell className="mt-16" />

        {/* Space bottom actions */}
        <div
          className={`mt-14 flex flex-col items-start gap-3 border-t ${RF.hairline} pt-10 sm:flex-row sm:items-center sm:gap-7`}
        >
          <Link href="/dashboard/roadmap" className={`${RF.btnStd} ${RF.btnInk}`}>
            {pick("Voir ma roadmap", "See my roadmap", "عرض خريطة طريقي")}
            <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
          </Link>
          <Link href="/agent" className={textAction}>
            <span className="border-b-2 border-orange-500 pb-0.5">{t("nav.agent")}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
          </Link>
          <Link href="/assessment/basic" className={textAction}>
            <span className="border-b-2 border-orange-500 pb-0.5">
              {pick("Refaire l'évaluation", "Retake the assessment", "إعادة التقييم")}
            </span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
          </Link>
          <Link href="/dashboard" className={textAction}>
            <span className="border-b-2 border-orange-500 pb-0.5">{t("asm.free.toDashboard")}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
          </Link>
        </div>
        <p className="mt-10 max-w-2xl text-xs leading-relaxed text-[#5b6654] dark:text-[#a9b59e]">
          {t("footer.disclaimer")}
        </p>
      </PageContainer>
    </main>
  );
}
