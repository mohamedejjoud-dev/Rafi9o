/**
 * Rafi9i — Dashboard · Soft skills. Space composition: two-column ruled
 * rows, big orange level numerals, "this week" action line.
 * Data and completion logic unchanged.
 */
"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Check, Flame, Lock } from "lucide-react";
import ErrorState from "@/components/shared/ErrorState";
import PageLoader from "@/components/shared/PageLoader";
import { RateBar, pick } from "@/components/dashboard/DashboardUI";
import { RF } from "@/components/design/space";
import dynamic from "next/dynamic";
import { localizeWeekLabel } from "@/lib/chart-theme";

/* recharts is heavy: load the chart after the page content. */
const SoftSkillTrendChart = dynamic(() => import("@/components/progress/SoftSkillTrendChart"), {
  ssr: false,
  loading: () => <div className="h-full w-full qe-skeleton" />,
});
import { api } from "@/lib/api";
import { useRequireAuth } from "@/lib/auth-client";
import { useAssessmentStore } from "@/lib/assessment-store";
import { useI18n } from "@/lib/i18n";
import { SOFT_SKILL_TREND } from "@/lib/mocks";
import type { LatestResult } from "@/lib/types";

export default function SoftSkillsPage() {
  const { session, loading } = useRequireAuth();
  const store = useAssessmentStore();
  const { t, locale } = useI18n();
  const [latest, setLatest] = useState<LatestResult | null>(null);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!session) return;
    api.results
      .latest()
      .then(setLatest)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "dsh.loadError"))
      .finally(() => setFetching(false));
  }, [session]);

  if (loading || !session) return <PageLoader message={t("dsh.loading")} />;
  if (fetching) return <PageLoader message={t("dsh.soft.loading")} />;

  if (error) {
    return (
      <div className="py-6">
        <ErrorState description={t(error)} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  const skills = latest?.result.softSkillPriorities ?? [];
  const isPremium = latest?.kind === "premium";
  const completedActions = store.completedSoftSkillActions.filter((id) =>
    skills.some((s) => s.id === id)
  );
  const trend = SOFT_SKILL_TREND.map((d) => ({ ...d, week: localizeWeekLabel(d.week, t) }));

  return (
    <div>
      <h2 className="sr-only">{t("dash.soft")}</h2>
      <p className={`${RF.lead} max-w-xl text-muted-foreground`}>{t("dsh.soft.subtitle")}</p>

      {skills.length === 0 ? (
        <div className={`mt-12 border-b ${RF.hairline} py-16 text-center`}>
          <h2 className={`${RF.h3} text-foreground`}>{t("dsh.soft.empty.title")}</h2>
          <p className={`${RF.small} mx-auto mt-2 max-w-md text-muted-foreground`}>
            {t("dsh.soft.empty.body")}
          </p>
          <Link href="/assessment/basic" className={`${RF.btnStd} ${RF.btnInk} mt-7`}>
            {t("dsh.soft.doAssessment")}
            <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
          </Link>
        </div>
      ) : (
        <>
          <section aria-label={t("dsh.soft.priorities")} className="mt-8 grid gap-x-12 lg:grid-cols-2">
            {skills.map((skill, i) => {
              const completed = store.completedSoftSkillActions.includes(skill.id);
              return (
                <article
                  key={skill.id}
                  className={`qe-rise ${RF.row} border-b ${RF.hairline}`}
                  style={{ "--d": `${(i % 4) * 0.04}s` } as CSSProperties}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-[1.0625rem] font-extrabold leading-snug text-foreground">
                      {skill.name}
                    </h3>
                    <span
                      className={`${RF.numMd} shrink-0 text-orange-600 dark:text-orange-400`}
                      aria-label={t("asm.level", { n: skill.currentLevel })}
                    >
                      {Math.round(skill.currentLevel)}%
                    </span>
                  </div>
                  <RateBar value={skill.currentLevel} label={skill.name} />
                  <p className={`${RF.small} mt-3 line-clamp-2 max-w-2xl text-muted-foreground`}>
                    <span className="font-extrabold text-foreground">{t("asm.skill.why")}</span>{" "}
                    {skill.reason}
                  </p>
                  <p className="mt-3 text-sm font-semibold leading-relaxed text-foreground">
                    <span className="text-orange-600 dark:text-orange-400">
                      {pick(locale, "Cette semaine — ", "This week — ", "هذا الأسبوع — ")}
                    </span>
                    {skill.action}
                  </p>
                  <button
                    type="button"
                    aria-pressed={completed}
                    onClick={() => store.toggleSoftSkillAction(skill.id)}
                    className={`qe-press mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-extrabold ${
                      completed
                        ? "bg-orange-500 text-[#111613] hover:bg-orange-400"
                        : "border border-[var(--qe-hairline)] text-foreground hover:border-orange-500 hover:text-orange-700 dark:hover:text-orange-300"
                    }`}
                  >
                    {completed && <Check className="h-4 w-4" strokeWidth={3} aria-hidden />}
                    {completed ? t("asm.skill.done") : t("asm.skill.markDone")}
                  </button>
                </article>
              );
            })}
          </section>
          {!isPremium && (
            <p className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {t("dsh.soft.lockedNote")}
            </p>
          )}

          {isPremium && latest.result.softSkillPriorities[0] && (
            <section
              aria-labelledby="weekly-challenge"
              className={`mt-14 border-t ${RF.hairline} pt-8`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="weekly-challenge"
                  className="flex items-center gap-2 text-sm font-extrabold text-muted-foreground"
                >
                  <Flame className="h-4 w-4 text-orange-600 dark:text-orange-400" aria-hidden />
                  {t("dsh.weekly.title")}
                </h2>
                {store.weeklyChallengeCompleted && (
                  <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[0.68rem] font-extrabold text-[#111613]">
                    {t("dsh.done")}
                  </span>
                )}
              </div>
              <p className={`${RF.h3} mt-3 text-foreground`}>
                {latest.result.softSkillPriorities[0].name}
              </p>
              <p className={`${RF.small} mt-2 max-w-2xl text-muted-foreground`}>
                <span className="font-extrabold text-orange-600 dark:text-orange-400">
                  {pick(locale, "Cette semaine — ", "This week — ", "هذا الأسبوع — ")}
                </span>
                {latest.result.softSkillPriorities[0].action}
              </p>
              <button
                type="button"
                aria-pressed={store.weeklyChallengeCompleted}
                onClick={() =>
                  store.setWeeklyChallengeCompleted(!store.weeklyChallengeCompleted)
                }
                className={`${RF.btnStd} mt-6 cursor-pointer ${
                  store.weeklyChallengeCompleted ? RF.btnOutline : RF.btnInk
                }`}
              >
                {store.weeklyChallengeCompleted ? t("dsh.weekly.resume") : t("dsh.markDone")}
              </button>
            </section>
          )}

          {/* Completed activities */}
          <section className="mt-16" aria-labelledby="activities">
            <h2 id="activities" className={`${RF.h3} text-foreground`}>
              {t("dsh.soft.activities")}
            </h2>
            {completedActions.length === 0 && !store.weeklyChallengeCompleted ? (
              <p className={`${RF.small} mt-3 max-w-xl text-muted-foreground`}>
                {t("dsh.soft.noActivities")}
              </p>
            ) : (
              <ul className="mt-4">
                {store.weeklyChallengeCompleted && (
                  <li
                    className={`flex items-center gap-3 border-b ${RF.hairline} py-4 text-sm font-semibold text-foreground`}
                  >
                    <Check
                      className="h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400"
                      strokeWidth={3}
                      aria-hidden
                    />
                    {t("dsh.weekly.title")}
                  </li>
                )}
                {skills
                  .filter((s) => completedActions.includes(s.id))
                  .map((s) => (
                    <li
                      key={s.id}
                      className={`flex items-center gap-3 border-b ${RF.hairline} py-4 text-sm font-semibold text-foreground`}
                    >
                      <Check
                        className="h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400"
                        strokeWidth={3}
                        aria-hidden
                      />
                      {t("dsh.soft.practicalAction", { name: s.name })}
                    </li>
                  ))}
              </ul>
            )}
          </section>

          {/* Trend chart */}
          <section className="mt-16" aria-labelledby="trend">
            <h2 id="trend" className={`${RF.h3} text-foreground`}>
              {t("dsh.soft.trend")}
            </h2>
            <p className={`${RF.small} mt-2 max-w-xl text-muted-foreground`}>
              {t("dsh.soft.trendBody")}
            </p>
            <div className="mt-6 h-52 w-full" role="img" aria-label={t("dsh.soft.trendAria")}>
              <SoftSkillTrendChart data={trend} avgLabel={t("dsh.soft.avgLevel")} />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
