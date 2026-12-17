/**
 * Rafi9i — Dashboard · Roadmap. Space composition: progress header with
 * big orange numeral, stacking step cards, ruled milestone columns.
 * Completion still goes through PATCH /progress/roadmap/{id}.
 */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, CircleDashed } from "lucide-react";
import ErrorState from "@/components/shared/ErrorState";
import PageLoader from "@/components/shared/PageLoader";
import RoadmapTasks from "@/components/dashboard/RoadmapTasks";
import { RateBar } from "@/components/dashboard/DashboardUI";
import { RF } from "@/components/design/space";
import { api } from "@/lib/api";
import { useRequireAuth } from "@/lib/auth-client";
import { useI18n } from "@/lib/i18n";
import type { LatestResult, RoadmapStep } from "@/lib/types";

export default function RoadmapPage() {
  const { session, loading } = useRequireAuth();
  const { t } = useI18n();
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

  const toggle = useCallback((id: string, completed: boolean) => {
    setLatest((prev) =>
      prev
        ? {
            ...prev,
            result: {
              ...prev.result,
              roadmap: prev.result.roadmap.map((r) => (r.id === id ? { ...r, completed } : r)),
            },
          }
        : prev
    );
    api.progress.roadmap(id, completed).catch(() => undefined);
  }, []);

  if (loading || !session) return <PageLoader message={t("dsh.loading")} />;
  if (fetching) return <PageLoader message={t("dsh.road.loading")} />;

  if (error) {
    return (
      <div className="py-6">
        <ErrorState description={t(error)} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  const steps: RoadmapStep[] = latest?.kind === "premium" ? latest.result.roadmap : [];
  const done = steps.filter((s) => s.completed);
  const upcoming = steps.filter((s) => !s.completed);
  const pct = Math.round((done.length / Math.max(1, steps.length)) * 100);

  return (
    <div>
      <h2 className="sr-only">{t("dsh.road.title")}</h2>
      <p className={`${RF.lead} max-w-xl text-muted-foreground`}>{t("dsh.road.subtitle")}</p>

      {steps.length === 0 ? (
        <div className={`mt-12 border-b ${RF.hairline} py-20 text-center`}>
          <h2 className={`${RF.h3} text-foreground`}>{t("dsh.road.empty.title")}</h2>
          <p className={`${RF.small} mx-auto mt-2 max-w-md text-muted-foreground`}>
            {t("dsh.road.empty.body")}
          </p>
          <Link href="/trial" className={`${RF.btnStd} ${RF.btnOrange} mt-7`}>
            {t("dsh.road.unlockPremium")}
            <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
          </Link>
        </div>
      ) : (
        <>
          {/* Overall progress */}
          <div className="mt-12">
            <div className="flex items-baseline justify-between text-sm font-extrabold text-muted-foreground">
              <span>{t("dsh.road.overall")}</span>
              <span className={`${RF.numMd} text-orange-600 dark:text-orange-400`}>
                {done.length}/{steps.length} · {pct}%
              </span>
            </div>
            <RateBar value={pct} label={t("dsh.road.overall")} />
            <p className={`${RF.small} mt-3 max-w-2xl text-muted-foreground`}>
              {t("dsh.road.milestonesText", { done: done.length, total: steps.length })}
            </p>
          </div>

          <div className="mt-8">
            <RoadmapTasks steps={steps} onToggle={toggle} />
          </div>

          {/* Milestones */}
          <section
            className="mt-8 grid gap-x-12 gap-y-12 lg:grid-cols-2"
            aria-label={t("dsh.road.milestones")}
          >
            <article className={`border-t ${RF.hairline} pt-8`}>
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-muted-foreground">
                <Check
                  className="h-4 w-4 text-orange-600 dark:text-orange-400"
                  strokeWidth={3}
                  aria-hidden
                />
                {t("dsh.road.reached", { count: done.length })}
              </h2>
              {done.length === 0 ? (
                <p className={`${RF.small} mt-3 text-muted-foreground`}>
                  {t("dsh.road.noneReached")}
                </p>
              ) : (
                <ul className="mt-2">
                  {done.map((s) => (
                    <li
                      key={s.id}
                      className={`flex items-center gap-3 border-b ${RF.hairline} py-3.5 text-sm font-semibold text-foreground`}
                    >
                      <Check
                        className="h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400"
                        strokeWidth={3}
                        aria-hidden
                      />
                      {s.title}
                    </li>
                  ))}
                </ul>
              )}
            </article>
            <article className={`border-t ${RF.hairline} pt-8`}>
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-muted-foreground">
                <CircleDashed className="h-4 w-4" aria-hidden />
                {t("dsh.road.upcoming", { count: upcoming.length })}
              </h2>
              <ul className="mt-2">
                {upcoming.slice(0, 4).map((s) => (
                  <li
                    key={s.id}
                    className={`flex items-center gap-3 border-b ${RF.hairline} py-3.5 text-sm font-semibold text-foreground`}
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" aria-hidden />
                    {s.title}
                  </li>
                ))}
                {upcoming.length > 4 && (
                  <li className="py-3.5 text-sm font-semibold text-muted-foreground">
                    {t("dsh.road.more", { count: upcoming.length - 4 })}
                  </li>
                )}
                {upcoming.length === 0 && (
                  <li className="py-3.5 text-sm font-extrabold text-orange-700 dark:text-orange-300">
                    {t("dsh.road.finished")}
                  </li>
                )}
              </ul>
            </article>
          </section>
        </>
      )}
    </div>
  );
}
