/**
 * Rafi9i — Basic assessment (12 questions) (Developer 2)
 */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AssessmentFlow from "@/components/assessment/AssessmentFlow";
import ErrorState from "@/components/shared/ErrorState";
import PageLoader from "@/components/shared/PageLoader";
import { RF } from "@/components/design/space";
import RafiLogo from "@/components/ui/RafiLogo";
import { api, demoBackend } from "@/lib/api";
import { useRequireAuth } from "@/lib/auth-client";
import { useAssessmentStore } from "@/lib/assessment-store";
import { useI18n } from "@/lib/i18n";
import { clearCachedOverview, readCachedOverview, writeCachedOverview } from "@/lib/assessment-cache";
import { basicSchema, type AssessmentOverview } from "@/lib/types";

/** Sentinel for failures without a server message; rendered as a translated fallback. */
const LOAD_FAILED = "__load_failed__";

export default function BasicAssessmentPage() {
  const { session, loading } = useRequireAuth();
  const { t, locale } = useI18n();
  const [overview, setOverview] = useState<AssessmentOverview | null>(null);
  const [error, setError] = useState<string>("");
  const [fetching, setFetching] = useState(true);

  const load = (useCache = true) => {
    const cached = useCache ? readCachedOverview("basic", locale) : null;
    if (cached) {
      setOverview(cached);
      setError("");
      setFetching(false);
      return;
    }
    setFetching(true);
    setError("");
    api.assessments
      .startBasic()
      .then((o) => {
        writeCachedOverview("basic", locale, o);
        setOverview(o);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : LOAD_FAILED))
      .finally(() => setFetching(false));
  };

  useEffect(() => {
    if (session) load();
  }, [session, locale]);

  if (loading || !session) return <PageLoader message={t("asm.loadingSpace")} />;

  return (
    <main>
      {/* Space rf-focus (48rem) + rf-pagepad */}
      <div className={`mx-auto w-full max-w-3xl px-4 sm:px-6 ${RF.pagepad}`}>
        {fetching && <PageLoader message={t("asm.basic.preparing")} />}

        {!fetching && error && (
          <ErrorState
            title={t("asm.basic.unavailable")}
            description={error === LOAD_FAILED ? t("asm.loadError") : error}
            onRetry={() => load(false)}
            onDemoFallback={() => {
              setOverview(demoBackend.startBasic());
              setError("");
            }}
          />
        )}

        {!fetching && !error && overview && overview.completed && (
          <div className="qe-rise text-center">
            <span className="qe-mood-celebrate inline-flex" aria-hidden>
              <RafiLogo iconOnly size={112} className="h-28 w-28" />
            </span>
            <h1 className={`${RF.h2} mx-auto mt-6 max-w-xl text-foreground`}>
              {t("asm.basic.done")}
            </h1>
            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
              <Link href="/results/free" className={`${RF.btnStd} ${RF.btnInk}`}>
                {t("asm.basic.viewResult")}
                <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
              </Link>
              <button
                type="button"
                onClick={() => setOverview({ ...overview, completed: false })}
                className="group inline-flex min-h-11 cursor-pointer items-center gap-2 py-2 text-sm font-extrabold text-foreground transition-colors duration-200 hover:text-orange-700 dark:hover:text-orange-300"
              >
                <span className="border-b-2 border-orange-500 pb-0.5">{t("asm.redo")}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
              </button>
            </div>
          </div>
        )}

        {!fetching && !error && overview && !overview.completed && (
          <AssessmentFlow
            variant="basic"
            title={t("asm.basic.title")}
            introMessage={t("asm.basic.intro")}
            loadingMessage={t("asm.basic.loading")}
            questions={overview.questions}
            schema={basicSchema}
            submit={(answers) => api.assessments.submitBasic(answers)}
            demoSubmit={(answers) => demoBackend.submitBasic(answers)}
            successRoute="/results/free"
            onSubmitted={() => {
              useAssessmentStore.getState().resetBasic();
              clearCachedOverview("basic");
            }}
          />
        )}
      </div>
    </main>
  );
}
