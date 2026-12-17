/**
 * Rafi9i — Dashboard home. Space composition: stat strip with big
 * numerals, top-match / next-action ruled columns, ink premium panel.
 * Data, trial logic and the demo fallback are unchanged.
 */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Crown,
  Flame,
  Route,
  Sparkles,
  TrendingUp,
  User,
} from "lucide-react";
import FoxGuide from "@/components/fox/FoxGuide";
import ErrorState from "@/components/shared/ErrorState";
import PageLoader from "@/components/shared/PageLoader";
import StatCard from "@/components/dashboard/StatCard";
import { RateBar, TextActionLink, pick } from "@/components/dashboard/DashboardUI";
import { RF } from "@/components/design/space";
import { api } from "@/lib/api";
import { useRequireAuth } from "@/lib/auth-client";
import { dashboardIsLimited } from "@/lib/access";
import { useAssessmentStore } from "@/lib/assessment-store";
import { useI18n } from "@/lib/i18n";
import type { DashboardData } from "@/lib/types";

const UPSELL_BENEFITS = [
  "premium.benefit.1.title",
  "premium.benefit.2.title",
  "premium.benefit.3.title",
  "premium.benefit.4.title",
  "premium.benefit.5.title",
  "premium.benefit.pay.title",
] as const;

export default function DashboardPage() {
  const { session, loading } = useRequireAuth();
  const store = useAssessmentStore();
  const { t, locale } = useI18n();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);

  const load = useCallback(() => {
    setFetching(true);
    setError("");
    api.dashboard
      .get()
      .then(setData)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "dsh.home.loadError"))
      .finally(() => setFetching(false));
  }, []);

  useEffect(() => {
    if (session) load();
  }, [session, load]);

  if (loading || !session) return <PageLoader message={t("dash.opening")} />;
  if (fetching) return <PageLoader message={t("dsh.home.gathering")} />;

  if (error || !data) {
    return (
      <div className="py-6">
        <ErrorState
          title={t("dsh.home.unavailable")}
          description={error ? t(error) : t("dsh.home.noData")}
          onRetry={load}
          onDemoFallback={() => {
            setData(demoFallbackDashboard(t));
            setError("");
          }}
        />
      </div>
    );
  }

  const limited = dashboardIsLimited(data.trial);
  const challenge = data.weeklyChallenge;
  const intlLocale = locale === "ar" ? "ar-MA" : locale === "en" ? "en-GB" : "fr-FR";
  const today = new Intl.DateTimeFormat(intlLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div>
      <p className="text-end text-xs font-semibold capitalize text-muted-foreground">{today}</p>

      {/* Stat strip */}
      <section
        aria-label={t("dsh.home.statsLabel")}
        className="mt-4 grid grid-cols-2 gap-x-12 gap-y-10 lg:grid-cols-4"
      >
        <StatCard
          icon={User}
          label={t("dsh.home.profile")}
          value={`${data.profileCompletion}%`}
          hint={t("dsh.home.completed")}
          index={0}
        />
        <StatCard
          icon={TrendingUp}
          label={t("dsh.home.streak")}
          value={t("dsh.home.streakValue", { count: data.streak })}
          hint={t("dsh.home.streakHint")}
          index={1}
        />
        <StatCard
          icon={BookOpen}
          label={t("dsh.home.resources")}
          value={`${data.completedResources}`}
          hint={t("dsh.home.resourcesHint")}
          index={2}
        />
        <StatCard
          icon={Route}
          label={t("dsh.home.roadmap")}
          value={`${data.roadmapProgress}%`}
          hint={t("dsh.home.roadmapHint")}
          index={3}
        />
      </section>

      {/* Top match + next action */}
      <div className="mt-14 grid gap-x-12 gap-y-12 lg:grid-cols-2">
        <article className={`border-t ${RF.hairline} pt-8`}>
          {data.primaryField ? (
            <>
              <h2 className="text-sm font-extrabold text-muted-foreground">
                {t("preview.topMatch")}
              </h2>
              <p className={`${RF.h3} mt-3 text-foreground`}>
                {data.primaryField.name}{" "}
                <span className="qe-numeral text-orange-600 dark:text-orange-400">
                  {Math.round(data.primaryField.score)}%
                </span>
              </p>
              <RateBar value={data.primaryField.score} label={data.primaryField.name} />
              <p className={`${RF.small} mt-4 max-w-md text-muted-foreground`}>
                {data.primaryField.nextAction}
              </p>
              <TextActionLink
                className="mt-4"
                href={limited ? "/results/free" : "/results/premium"}
              >
                {pick(
                  locale,
                  "Voir mon résultat complet",
                  "See my full result",
                  "عرض نتيجتي الكاملة"
                )}
              </TextActionLink>
            </>
          ) : (
            <>
              <FoxGuide
                stage="dashboard"
                mood="encouraging"
                compact
                message={t("dsh.home.noOrientation.body")}
              />
              <h2 className={`${RF.h3} mt-6 text-foreground`}>
                {t("dsh.home.noOrientation.title")}
              </h2>
              <Link href="/assessment/basic" className={`${RF.btnStd} ${RF.btnInk} mt-6`}>
                {t("hero.cta.free")}
                <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
              </Link>
            </>
          )}
        </article>

        <article className={`border-t ${RF.hairline} pt-8`}>
          <h2 className="text-sm font-extrabold text-muted-foreground">
            {t("dsh.home.nextAction")}
          </h2>
          <p className="mt-3 text-lg font-extrabold leading-snug text-foreground sm:text-xl">
            {data.nextAction}
          </p>
          <p className={`${RF.small} mt-2 max-w-md text-muted-foreground`}>
            {t("dsh.home.stage")} — {data.orientationStage}
          </p>
          <RateBar
            value={data.primaryField ? 70 : 20}
            label={t("dsh.home.stageProgress")}
          />
          <TextActionLink className="mt-4" href="/dashboard/roadmap">
            {t("dash.roadmap")}
          </TextActionLink>
        </article>
      </div>

      {/* Weekly challenge */}
      {challenge && (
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
          <p className={`${RF.h3} mt-3 text-foreground`}>{challenge.name}</p>
          <p className={`${RF.small} mt-2 max-w-2xl text-muted-foreground`}>
            <span className="font-extrabold text-orange-600 dark:text-orange-400">
              {pick(locale, "Cette semaine — ", "This week — ", "هذا الأسبوع — ")}
            </span>
            {challenge.action}
          </p>
          <button
            type="button"
            aria-pressed={store.weeklyChallengeCompleted}
            onClick={() => store.setWeeklyChallengeCompleted(!store.weeklyChallengeCompleted)}
            className={`${RF.btnStd} mt-6 cursor-pointer ${
              store.weeklyChallengeCompleted ? RF.btnOutline : RF.btnInk
            }`}
          >
            {store.weeklyChallengeCompleted ? t("dsh.weekly.resume") : t("dsh.markDone")}
          </button>
        </section>
      )}

      {/* Plan upsell / premium status */}
      {limited ? (
        <section
          aria-labelledby="premium-upsell-title"
          className={`${RF.panel} ${RF.panelBg} ${RF.onPanel} mt-14`}
        >
          <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
            <div>
              <h2
                id="premium-upsell-title"
                className={`${RF.h2} ${RF.onPanelHeading} flex items-center gap-3`}
              >
                <Crown className="h-7 w-7 shrink-0 text-orange-400" aria-hidden />
                {t("premium.page.title")}
              </h2>
              <p className={`${RF.numXl} mt-4`}>{t("premium.price")}</p>
              <p className={`${RF.small} ${RF.onPanelDim} mt-3 max-w-sm`}>
                {t("ai.locked.text")}
              </p>
              <Link href="/trial" className={`${RF.btnStd} ${RF.btnOrange} mt-8`}>
                <Crown className="h-5 w-5" aria-hidden />
                {t("ai.locked.cta")}
              </Link>
              <p className={`mt-3 text-xs font-semibold ${RF.onPanelMuted}`}>
                {t("premium.step3.text")}
              </p>
            </div>
            <ul className="space-y-3 self-center">
              {UPSELL_BENEFITS.map((key) => (
                <li key={key} className="flex items-start gap-2.5 text-sm font-medium">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-orange-400"
                    strokeWidth={3}
                    aria-hidden
                  />
                  {t(key)}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : (
        <section
          className={`${RF.panelBg} ${RF.onPanel} mt-12 flex flex-wrap items-center gap-3 rounded-[1.25rem] px-6 py-5 text-sm font-semibold`}
        >
          <Sparkles className="h-5 w-5 shrink-0 text-orange-400" aria-hidden />
          <span>
            <strong>{t("dsh.home.premiumActive")}.</strong> {t("dsh.home.premiumActiveBody")}
          </span>
          <Link
            href="/results/premium"
            className="group ms-auto inline-flex items-center gap-2 py-2 text-sm font-extrabold text-[#f5f6f3] transition-colors duration-200 hover:text-orange-300"
          >
            <span className="border-b-2 border-orange-500 pb-0.5">
              {t("dsh.seePremiumResult")}
            </span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
              aria-hidden
            />
          </Link>
        </section>
      )}
    </div>
  );
}

/* Minimal fallback when the dashboard is completely unavailable. */
function demoFallbackDashboard(t: (key: string) => string): DashboardData {
  return {
    profileCompletion: 25,
    trial: { status: "not_started", startedAt: null, expiresAt: null, daysRemaining: 0, accessLevel: "free" },
    orientationStage: t("dsh.home.fallback.stage"),
    primaryField: null,
    weeklyChallenge: null,
    roadmapProgress: 0,
    completedResources: 0,
    streak: 0,
    nextAction: t("dsh.home.fallback.next"),
  };
}
