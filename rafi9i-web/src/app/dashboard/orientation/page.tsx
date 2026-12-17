/**
 * Rafi9i — Dashboard · Orientation. Space composition: ruled field rows
 * with big orange scores; assessment status as ruled columns.
 * Data and premium logic unchanged.
 */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, Check, CircleDashed, Crown } from "lucide-react";
import ErrorState from "@/components/shared/ErrorState";
import PageLoader from "@/components/shared/PageLoader";
import { FieldRow, TextActionLink } from "@/components/dashboard/DashboardUI";
import { RF } from "@/components/design/space";
import { api } from "@/lib/api";
import { useRequireAuth } from "@/lib/auth-client";
import { formatDate, isPremiumAccess } from "@/lib/access";
import { useAssessmentStore } from "@/lib/assessment-store";
import { useI18n } from "@/lib/i18n";
import { FIELDS_CATALOG } from "@/lib/mocks";
import type { LatestResult, TrialStatus } from "@/lib/types";

export default function OrientationPage() {
  const { session, loading } = useRequireAuth();
  const store = useAssessmentStore();
  const { t, locale } = useI18n();
  const [latest, setLatest] = useState<LatestResult | null>(null);
  const [trial, setTrial] = useState<TrialStatus | null>(null);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!session) return;
    Promise.all([api.results.latest(), api.trial.status()])
      .then(([r, status]) => {
        setLatest(r);
        setTrial(status);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "dsh.loadError"))
      .finally(() => setFetching(false));
  }, [session]);

  if (loading || !session) return <PageLoader message={t("dsh.loading")} />;
  if (fetching) return <PageLoader message={t("dsh.ori.loading")} />;

  if (error) {
    return (
      <div className="mt-10">
        <ErrorState description={t(error)} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  const basicDone = latest !== null;
  const premiumDone = latest?.kind === "premium";
  const topFields = latest?.result.topFields ?? [];
  const exploredIds = new Set(topFields.map((f) => f.id));
  const hasPremium = trial !== null && isPremiumAccess(trial);

  return (
    <div>
      <h2 className="sr-only">{t("dash.orientation")}</h2>

      {/* Top matches */}
      <section aria-labelledby="top-matches">
<h2 id="top-matches" className="sr-only">{t("dsh.ori.topMatches")}</h2>
        {topFields.length === 0 ? (
          <>
            <p className={`${RF.small} mt-8 max-w-xl text-muted-foreground`}>
              {t("dsh.ori.noMatches")}
            </p>
            <Link href="/assessment/basic" className={`${RF.btnStd} ${RF.btnInk} mt-10`}>
              {t("hero.cta.free")}
              <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
            </Link>
          </>
        ) : (
          <div>
            {topFields.map((f, i) => (
              <FieldRow
                key={f.id}
                field={f}
                index={i}
                saved={store.savedFields.includes(f.id)}
                onToggleSave={() => store.toggleSavedField(f.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Assessment status */}
      <section
        aria-labelledby="status-title"
        className="mt-16 grid gap-x-12 gap-y-12 lg:grid-cols-2"
      >
        <h2 id="status-title" className="sr-only">
          {t("dsh.ori.statusTitle")}
        </h2>
        <article className="border-t-2 border-foreground pt-8">
          <div className="flex items-center gap-2">
            {basicDone ? (
              <Check className="h-5 w-5 text-orange-600 dark:text-orange-400" strokeWidth={3} aria-hidden />
            ) : (
              <CircleDashed className="h-5 w-5 text-muted-foreground" aria-hidden />
            )}
            <h3 className={`${RF.h3} text-foreground`}>{t("dsh.ori.basic")}</h3>
            <span className="ms-auto text-xs font-extrabold text-muted-foreground">
              {t("dsh.free")}
            </span>
          </div>
          <p className={`${RF.small} mt-3 max-w-md text-muted-foreground`}>
            {basicDone
              ? t("dsh.doneOn", { date: formatDate(latest.generatedAt, locale) })
              : t("dsh.ori.basicTodo")}
          </p>
          {basicDone ? (
            <TextActionLink className="mt-4" href="/results/free">
              {t("dsh.ori.reviewResult")}
            </TextActionLink>
          ) : (
            <Link href="/assessment/basic" className={`${RF.btnStd} ${RF.btnInk} mt-6`}>
              {t("dsh.start")}
              <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
            </Link>
          )}
        </article>

        <article
          className={`border-t-2 pt-8 ${premiumDone || hasPremium ? "border-orange-500" : "border-foreground"}`}
        >
          <div className="flex items-center gap-2">
            {premiumDone ? (
              <Check className="h-5 w-5 text-orange-600 dark:text-orange-400" strokeWidth={3} aria-hidden />
            ) : (
              <Crown className="h-5 w-5 text-orange-600 dark:text-orange-400" aria-hidden />
            )}
            <h3 className={`${RF.h3} text-foreground`}>{t("dsh.ori.advanced")}</h3>
            <span className="ms-auto text-xs font-extrabold text-orange-700 dark:text-orange-300">
              {t("dsh.premium")}
            </span>
          </div>
          <p className={`${RF.small} mt-3 max-w-md text-muted-foreground`}>
            {premiumDone
              ? t("dsh.doneOn", { date: formatDate(latest.generatedAt, locale) })
              : hasPremium
                ? t("dsh.ori.advancedIncluded")
                : t("dsh.ori.advancedLocked")}
          </p>
          {premiumDone ? (
            <TextActionLink className="mt-4" href="/results/premium">
              {t("dsh.seePremiumResult")}
            </TextActionLink>
          ) : (
            <Link
              href={hasPremium ? "/assessment/advanced" : "/trial"}
              className={`${RF.btnStd} ${hasPremium ? RF.btnInk : RF.btnOrange} mt-6`}
            >
              {hasPremium ? t("dsh.ori.takeAssessment") : t("dsh.unlock")}
              <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
            </Link>
          )}
        </article>
      </section>

      {/* Fields explored */}
      <section className="mt-16" aria-labelledby="explored">
        <h2 id="explored" className={`${RF.h3} text-foreground`}>
          {t("dsh.ori.explored")}
        </h2>
        <p className={`${RF.small} mt-2 max-w-xl text-muted-foreground`}>
          {t("dsh.ori.exploredBody")}
        </p>
        <ul className="mt-6 grid gap-x-12 sm:grid-cols-2">
          {FIELDS_CATALOG.map((f) => {
            const explored = exploredIds.has(f.id);
            return (
              <li
                key={f.id}
                className={`flex items-center justify-between gap-4 border-b ${RF.hairline} py-4`}
              >
                <span
                  className={`text-[1.0625rem] font-extrabold leading-snug ${
                    explored ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {f.name}
                </span>
                {explored && (
                  <span className="flex shrink-0 items-center gap-1.5 text-xs font-extrabold text-orange-700 dark:text-orange-300">
                    <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                    {t("dsh.ori.exploredTag")}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Saved selections */}
      <section className="mt-16" aria-labelledby="saved-selections">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2
            id="saved-selections"
            className={`${RF.h3} flex items-center gap-2 text-foreground`}
          >
            <Bookmark className="h-5 w-5 text-orange-600 dark:text-orange-400" aria-hidden />
            {t("dsh.ori.saved")}
          </h2>
          <TextActionLink href="/dashboard/saved">{t("dsh.seeAll")}</TextActionLink>
        </div>
        {store.savedFields.length === 0 ? (
          <p className={`${RF.small} mt-4 max-w-xl text-muted-foreground`}>
            {t("dsh.ori.noSaved")}
          </p>
        ) : (
          <div className="mt-2">
            {topFields
              .filter((f) => store.savedFields.includes(f.id))
              .map((f) => (
                <FieldRow
                  key={f.id}
                  field={f}
                  saved
                  onToggleSave={() => store.toggleSavedField(f.id)}
                />
              ))}
          </div>
        )}
      </section>
    </div>
  );
}
