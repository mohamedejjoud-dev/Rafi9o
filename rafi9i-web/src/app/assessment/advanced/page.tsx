/**
 * Rafi9i — Advanced assessment (10 deep questions) (Developer 2)
 * Premium Preview gated: requires an active trial or Premium plan.
 */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, RefreshCcw } from "lucide-react";
import AssessmentFlow from "@/components/assessment/AssessmentFlow";
import ErrorState from "@/components/shared/ErrorState";
import PageLoader from "@/components/shared/PageLoader";
import { RF } from "@/components/design/space";
import RafiLogo from "@/components/ui/RafiLogo";
import DemoBadge from "@/components/shared/DemoBadge";
import { api, demoBackend } from "@/lib/api";
import { useRequireAuth } from "@/lib/auth-client";
import { isPremiumAccess } from "@/lib/access";
import { useAssessmentStore } from "@/lib/assessment-store";
import { useI18n } from "@/lib/i18n";
import { clearCachedOverview, readCachedOverview, writeCachedOverview } from "@/lib/assessment-cache";
import { advancedSchema, type AssessmentOverview, type TrialStatus } from "@/lib/types";

/** Sentinel for failures without a server message; rendered as a translated fallback. */
const LOAD_FAILED = "__load_failed__";

export default function AdvancedAssessmentPage() {
  const { session, loading } = useRequireAuth();
  const router = useRouter();
  const { t, locale } = useI18n();

  const [trial, setTrial] = useState<TrialStatus | null>(null);
  const [overview, setOverview] = useState<AssessmentOverview | null>(null);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!session) return;
    // Check access first: the API refuses advanced questions to non-Premium
    // users, and the page shows the unlock screen instead of an error.
    api.trial
      .status()
      .then(async (status) => {
        setTrial(status);
        if (!isPremiumAccess(status)) return;
        const cached = readCachedOverview("advanced", locale);
        if (cached) {
          setOverview(cached);
          return;
        }
        const o = await api.assessments.startAdvanced();
        writeCachedOverview("advanced", locale, o);
        setOverview(o);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : LOAD_FAILED))
      .finally(() => setChecking(false));
  }, [session, locale]);

  if (loading || !session) return <PageLoader message={t("asm.loadingSpace")} />;

  if (checking) return <PageLoader message={t("premium.loading")} />;

  /* Access gate: Premium Preview required for the advanced assessment */
  if (trial && !isPremiumAccess(trial)) {
    return (
      <main>
        <div className={`qe-rise mx-auto w-full max-w-3xl px-4 text-center sm:px-6 ${RF.pagepad}`}>
          <span className="qe-mood-happy inline-flex" aria-hidden>
            <RafiLogo iconOnly size={112} className="h-28 w-28" />
          </span>
          <h1 className={`${RF.h2} mt-6 flex items-center justify-center gap-3 text-foreground`}>
            {t("premium.locked")}
            <Lock className="h-6 w-6 shrink-0 text-orange-600 dark:text-orange-400" aria-hidden />
          </h1>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">{t("asm.adv.gate")}</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
            <Link href="/trial" className={`${RF.btnStd} ${RF.btnOrange}`}>
              {t("ai.locked.cta")}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
            </Link>
            <Link
              href="/results/free"
              className="group inline-flex min-h-11 items-center gap-2 py-2 text-sm font-extrabold text-foreground transition-colors duration-200 hover:text-orange-700 dark:hover:text-orange-300"
            >
              <span className="border-b-2 border-orange-500 pb-0.5">{t("asm.adv.reviewFree")}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main>
      {/* Space rf-focus (48rem) + rf-pagepad */}
      <div className={`mx-auto w-full max-w-3xl px-4 sm:px-6 ${RF.pagepad}`}>
        <div className="mb-4 flex justify-end">
          <DemoBadge />
        </div>

        {!overview && !error && <PageLoader message={t("asm.adv.preparing")} />}

        {!overview && error && (
          <ErrorState
            title={t("asm.adv.unavailable")}
            description={error === LOAD_FAILED ? t("asm.loadError") : error}
            onRetry={() => {
              setChecking(true);
              setError("");
              api.assessments
                .startAdvanced()
                .then(setOverview)
                .catch((e: unknown) => setError(e instanceof Error ? e.message : LOAD_FAILED))
                .finally(() => setChecking(false));
            }}
            onDemoFallback={() => {
              setOverview(demoBackend.startAdvanced());
              setError("");
            }}
          />
        )}

        {overview && overview.completed && (
          <div className="qe-rise pb-28 pt-4 text-center sm:pt-8">
            <span className="qe-mood-celebrate inline-flex" aria-hidden>
              <RafiLogo iconOnly size={112} className="h-28 w-28" />
            </span>
            <h1 className={`${RF.h2} mx-auto mt-6 max-w-xl text-foreground`}>
              {t("asm.adv.done")}
            </h1>
            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
              <Link href="/results/premium" className={`${RF.btnStd} ${RF.btnInk}`}>
                {t("asm.adv.viewResult")}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Link>
              <button
                type="button"
                onClick={() => setOverview({ ...overview, completed: false })}
                className="group inline-flex min-h-11 cursor-pointer items-center gap-2 py-2 text-sm font-extrabold text-foreground transition-colors duration-200 hover:text-orange-700 dark:hover:text-orange-300"
              >
                <span className="border-b-2 border-orange-500 pb-0.5">{t("asm.redo")}</span>
                <RefreshCcw className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        )}

        {overview && !overview.completed && (
          <AssessmentFlow
            variant="advanced"
            title={t("asm.adv.title")}
            introMessage={t("asm.adv.intro")}
            loadingMessage={t("asm.adv.loading")}
            questions={overview.questions}
            schema={advancedSchema}
            submit={(answers) => api.assessments.submitAdvanced(answers)}
            demoSubmit={(answers) => demoBackend.submitAdvanced(answers)}
            successRoute="/results/premium"
            onSubmitted={() => {
              useAssessmentStore.getState().resetAdvanced();
              clearCachedOverview("advanced");
            }}
          />
        )}
      </div>
    </main>
  );
}
