/**
 * Rafi9i — Premium page. No space equivalent screen: aligned to the
 * space pricing composition (ink premium panel, big price numeral,
 * ruled steps/benefits). States: free → pending (WhatsApp payment sent,
 * awaiting admin verification) → subscribed, plus expired. The 3-day
 * preview ("active") exists only in demo mode. Logic unchanged.
 */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Crown, FlaskConical, RefreshCw } from "lucide-react";
import FoxGuide from "@/components/fox/FoxGuide";
import ErrorState from "@/components/shared/ErrorState";
import PageLoader from "@/components/shared/PageLoader";
import BenefitsList from "@/components/trial/BenefitsList";
import TrialCountdown from "@/components/trial/TrialCountdown";
import UpgradeButton from "@/components/trial/UpgradeButton";
import DemoTrialTools from "@/components/trial/DemoTrialTools";
import { RF } from "@/components/design/space";
import { api, getApiMode, onApiModeChange, type ApiMode } from "@/lib/api";
import { useRequireAuth } from "@/lib/auth-client";
import { useI18n } from "@/lib/i18n";
import { startTrial as startDemoPreview } from "@/lib/mocks";
import { formatPremiumDate } from "@/lib/premium";
import type { LatestResult, TrialStatus } from "@/lib/types";

const STEPS = ["premium.step1", "premium.step2", "premium.step3"] as const;

export default function PremiumPage() {
  const { session, loading } = useRequireAuth();
  const { t, locale, dir } = useI18n();

  const [trial, setTrial] = useState<TrialStatus | null>(null);
  const [latest, setLatest] = useState<LatestResult | null>(null);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);
  const [checking, setChecking] = useState(false);
  const [apiMode, setApiMode] = useState<ApiMode>("live");

  useEffect(() => {
    setApiMode(getApiMode());
    return onApiModeChange(setApiMode);
  }, []);

  const load = useCallback(() => {
    setFetching(true);
    setError("");
    Promise.all([api.trial.status(), api.results.latest()])
      .then(([status, result]) => {
        setTrial(status);
        setLatest(result);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : t("premium.toast.error")))
      .finally(() => setFetching(false));
  }, [t]);

  useEffect(() => {
    if (session) load();
  }, [session, load]);

  const checkStatus = () => {
    setChecking(true);
    api.trial
      .status()
      .then(setTrial)
      .catch(() => undefined)
      .finally(() => setChecking(false));
  };

  if (loading || !session) return <PageLoader message={t("premium.loading")} />;

  const isDemo = apiMode === "demo";
  const advancedDone = latest?.kind === "premium";
  const premiumNextStep = (tone: string) =>
    advancedDone ? (
      <Link href="/results/premium" className={`${RF.btnStd} ${tone} flex-1`}>
        {t("premium.cta.result")}
        <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
      </Link>
    ) : (
      <Link href="/assessment/advanced" className={`${RF.btnStd} ${tone} flex-1`}>
        {t("premium.cta.advanced")}
        <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
      </Link>
    );

  return (
    <main className={`qe-shell ${RF.pagepad}`} dir={dir}>
      {isDemo && (
        <div className="mb-10">
          <DemoTrialTools onChanged={load} />
        </div>
      )}

      {fetching && <PageLoader message={t("premium.loading")} />}

      {!fetching && error && <ErrorState description={error} onRetry={load} />}

      {!fetching && !error && trial && (
        <>
          {trial.status === "subscribed" && (
            <section className={`${RF.panel} ${RF.panelBg} ${RF.onPanel}`}>
              <FoxGuide stage="trial" mood="celebrating" message={t("premium.active.text")} />
              <span className="mt-10 inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-xs font-extrabold text-[#111613]">
                <Crown className="h-3.5 w-3.5" aria-hidden />
                {t("premium.badge")}
              </span>
              <h1 className={`${RF.h1} ${RF.onPanelHeading} mt-4 max-w-2xl`}>
                {t("premium.active.title")}
              </h1>
              <p className={`${RF.lead} ${RF.onPanelDim} mt-4 max-w-xl`}>
                {trial.expiresAt
                  ? `${t("premium.active.until")} ${formatPremiumDate(trial.expiresAt, locale)}`
                  : t("premium.active.unlimited")}
              </p>
              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                {premiumNextStep(RF.btnOrange)}
                <Link
                  href="/dashboard"
                  className={`${RF.btnStd} flex-1 border border-[#4f6049] text-[#f5f6f3] hover:border-[#f5f6f3]`}
                >
                  {t("premium.cta.dashboard")}
                </Link>
              </div>
            </section>
          )}

          {trial.status === "active" && (
            /* Demo-only 3-day preview */
            <section>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-800 dark:bg-orange-950/60 dark:text-orange-200">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden />
                {t("premium.demo.active")}
              </span>
              <h1 className={`${RF.h1} mt-4 max-w-2xl text-foreground`}>
                {t("premium.active.title")}
              </h1>
              <p className={`${RF.lead} mt-4 max-w-xl text-muted-foreground`}>
                {t("premium.demo.until")} {formatPremiumDate(trial.expiresAt, locale)}
              </p>
              {trial.expiresAt && (
                <div className="mt-12">
                  <TrialCountdown expiresAt={trial.expiresAt} />
                </div>
              )}
              <div className="mt-12 flex flex-col gap-4 sm:flex-row">
                {premiumNextStep(RF.btnInk)}
                <UpgradeButton variant="outline" className="flex-1" onRequested={setTrial} />
              </div>
            </section>
          )}

          {trial.status === "pending" && (
            <section>
              <FoxGuide stage="trial" mood="encouraging" message={t("premium.pending.text")} />
              <span className="mt-10 inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-800 dark:bg-orange-950/60 dark:text-orange-200">
                <Clock className="h-3.5 w-3.5" aria-hidden />
                {t("premium.pending.badge")}
              </span>
              <h1 className={`${RF.h1} mt-4 max-w-2xl text-foreground`}>
                {t("premium.pending.title")}
              </h1>
              {trial.requestedAt && (
                <p className={`${RF.lead} mt-4 max-w-xl text-muted-foreground`}>
                  {t("premium.pending.since")} {formatPremiumDate(trial.requestedAt, locale)}
                </p>
              )}
              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <button
                  type="button"
                  onClick={checkStatus}
                  disabled={checking}
                  aria-busy={checking}
                  className={`${RF.btnStd} ${RF.btnInk} flex-1 cursor-pointer disabled:opacity-60`}
                >
                  <RefreshCw
                    className={`h-5 w-5 ${checking ? "animate-spin motion-reduce:animate-none" : ""}`}
                    aria-hidden
                  />
                  {t("premium.cta.check")}
                </button>
                <UpgradeButton
                  variant="outline"
                  className="flex-1"
                  label={t("premium.cta.reopen")}
                />
              </div>
              <p className="mt-4 text-xs font-semibold text-muted-foreground">
                {t("premium.free.keeps")}
              </p>
            </section>
          )}

          {(trial.status === "not_started" || trial.status === "expired") && (
            <section>
              <div className="grid items-stretch gap-12 lg:grid-cols-2">
                <article className={`${RF.panel} ${RF.panelBg} ${RF.onPanel} relative`}>
                  <FoxGuide
                    stage="trial"
                    mood={trial.status === "expired" ? "concerned" : "encouraging"}
                    message={
                      trial.status === "expired" ? t("premium.expired.text") : t("ai.locked.text")
                    }
                  />
                  <h1
                    className={`${RF.h1} ${RF.onPanelHeading} mt-10 flex items-start gap-3`}
                  >
                    <Crown className="mt-2 h-8 w-8 shrink-0 text-orange-400" aria-hidden />
                    {trial.status === "expired"
                      ? t("premium.expired.title")
                      : t("premium.page.title")}
                  </h1>
                  <p className={`${RF.small} ${RF.onPanelDim} mt-4 max-w-sm`}>
                    {t("premium.page.subtitle")}
                  </p>
                  <p className={`${RF.numXl} mt-6`}>{t("premium.price")}</p>
                  <UpgradeButton
                    size="lg"
                    className="mt-8 w-full sm:w-auto"
                    onRequested={setTrial}
                  />
                  <p className={`mt-4 text-xs font-semibold ${RF.onPanelMuted}`}>
                    {t("premium.free.keeps")}
                  </p>
                </article>

                <article className="self-center">
                  <h2 className={`${RF.h3} text-foreground`}>{t("premium.steps.title")}</h2>
                  <ol className="mt-4">
                    {STEPS.map((step, index) => (
                      <li
                        key={step}
                        className={`${RF.row} flex items-start gap-5 border-b ${RF.hairline}`}
                      >
                        <span
                          className="qe-numeral text-base text-orange-500"
                          aria-hidden
                        >
                          0{index + 1}
                        </span>
                        <div>
                          <h3 className="text-[1.0625rem] font-extrabold leading-snug text-foreground">
                            {t(`${step}.title`)}
                          </h3>
                          <p className={`${RF.small} mt-1.5 max-w-md text-muted-foreground`}>
                            {t(`${step}.text`)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </article>
              </div>

              <div className="mt-16">
                <BenefitsList columns={2} />
              </div>

              {isDemo && trial.status === "not_started" && (
                <div className={`mt-14 border-y ${RF.hairline} py-6`}>
                  <p className={`${RF.small} max-w-xl text-muted-foreground`}>
                    {t("premium.demo.note")}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTrial(startDemoPreview())}
                    className={`${RF.btnStd} ${RF.btnOutline} mt-5 cursor-pointer`}
                  >
                    <FlaskConical className="h-5 w-5" aria-hidden />
                    {t("premium.demo.start")}
                  </button>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </main>
  );
}
