/**
 * Rafi9i — Dashboard · Progress. Space composition: category bars with
 * big orange numerals beside Rafi's message; overall as a big numeral.
 * Data and calculations unchanged.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, Heart } from "lucide-react";
import ErrorState from "@/components/shared/ErrorState";
import PageLoader from "@/components/shared/PageLoader";
import Image from "next/image";
import CountUp from "@/components/motion/CountUp";
import { RateBar, TextActionLink, pick } from "@/components/dashboard/DashboardUI";
import { RF } from "@/components/design/space";
import { api } from "@/lib/api";
import { useRequireAuth } from "@/lib/auth-client";
import { useAssessmentStore } from "@/lib/assessment-store";
import { useI18n } from "@/lib/i18n";
import type { DashboardData, LatestResult } from "@/lib/types";

export default function ProgressPage() {
  const { session, loading } = useRequireAuth();
  const store = useAssessmentStore();
  const { t, locale } = useI18n();
  const [latest, setLatest] = useState<LatestResult | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!session) return;
    Promise.all([api.results.latest(), api.dashboard.get()])
      .then(([r, d]) => {
        setLatest(r);
        setDashboard(d);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "dsh.loadError"))
      .finally(() => setFetching(false));
  }, [session]);

  const categories = useMemo(() => {
    const premium = latest?.kind === "premium" ? latest.result : null;
    const resources = premium
      ? Math.round((premium.resources.filter((r) => r.completed).length / Math.max(1, premium.resources.length)) * 100)
      : 0;
    const softSkills = premium
      ? Math.round(
          ((premium.softSkillPriorities.filter((s) => store.completedSoftSkillActions.includes(s.id)).length +
            (store.weeklyChallengeCompleted ? 1 : 0)) /
            Math.max(1, premium.softSkillPriorities.length + 1)) *
            100
        )
      : 0;
    const roadmap = premium
      ? Math.round((premium.roadmap.filter((r) => r.completed).length / Math.max(1, premium.roadmap.length)) * 100)
      : 0;
    return [
      { labelKey: "dsh.prog.cat.profile", value: dashboard?.profileCompletion ?? 0 },
      { labelKey: "dsh.prog.cat.roadmap", value: roadmap },
      { labelKey: "dsh.prog.cat.resources", value: resources },
      { labelKey: "dsh.prog.cat.soft", value: softSkills },
    ];
  }, [latest, dashboard, store.completedSoftSkillActions, store.weeklyChallengeCompleted]);

  if (loading || !session) return <PageLoader message={t("dsh.loading")} />;
  if (fetching) return <PageLoader message={t("dsh.prog.loading")} />;

  if (error || !dashboard) {
    return (
      <div className="mt-10">
        <ErrorState
          description={error ? t(error) : t("dsh.dataUnavailable")}
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  const overall = Math.round(categories.reduce((acc, c) => acc + c.value, 0) / categories.length);
  const summary = `${t("dsh.prog.streakLabel")} ${t("dsh.prog.streakDays", {
    count: dashboard.streak,
  })} · ${t("dsh.prog.summaryRest", {
    resources: dashboard.completedResources,
    roadmap: dashboard.roadmapProgress,
  })}`;

  return (
    <div>
      <h2 className="sr-only">{t("dash.progress")}</h2>

      <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-2">
        <article aria-labelledby="categories">
          <h2
            id="categories"
            className={`${RF.h3} flex items-center gap-2 text-foreground`}
          >
            <BarChart3 className="h-5 w-5 text-orange-500" aria-hidden />
            {t("dash.progress")}
          </h2>
          <div className="mt-7 space-y-6">
            {categories.map((c) => (
              <div key={c.labelKey}>
                <div className="flex items-baseline justify-between text-sm font-extrabold text-[#333b31] dark:text-[#c9d2c0]">
                  <span>{t(c.labelKey)}</span>
                  <span className={`${RF.numMd} text-orange-600 dark:text-orange-400`}>
                    <CountUp value={`${c.value}%`} />
                  </span>
                </div>
                <RateBar value={c.value} label={t(c.labelKey)} />
              </div>
            ))}
          </div>
        </article>

        <article>
          <h2 className={`${RF.h3} flex items-center gap-2 text-foreground`}>
            <Heart className="h-5 w-5 text-orange-500" aria-hidden />
            {pick(locale, "Message de Rafi", "A word from Rafi", "كلمة من رافي")}
          </h2>
          <div className="mt-6 flex items-start gap-4">
            <Image src="/images/rafi9i-mark.png" alt="" width={64} height={64} className="rf-float h-16 w-16 shrink-0 object-contain" />
            <p className="rounded-[1.25rem] rounded-ss-md border border-orange-200 bg-orange-100 px-5 py-4 text-[0.95rem] font-medium leading-[1.66] text-[#111613] dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-50">
              {dashboard.nextAction}
            </p>
          </div>
          <TextActionLink className="mt-6" href="/agent">
            {t("nav.agent")}
          </TextActionLink>
        </article>
      </div>

      {/* Overall */}
      <section className="mt-14 flex flex-wrap items-end gap-x-12 gap-y-6 border-t-2 border-foreground pt-8">
        <p className={`${RF.numXl} text-orange-600 dark:text-orange-400`}><CountUp value={`${overall}%`} /></p>
        <div className="min-w-0 flex-1 pb-1">
          <h2 className={`${RF.h3} text-foreground`}>
            {t("dsh.prog.overall", { value: overall })}
          </h2>
          <p className={`${RF.small} mt-2 max-w-xl text-muted-foreground`}>{summary}</p>
        </div>
      </section>

    </div>
  );
}
