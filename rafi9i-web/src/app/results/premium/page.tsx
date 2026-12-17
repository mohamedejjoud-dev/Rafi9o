/**
 * Rafi9i — Premium result: 4 detailed sections (Developer 2)
 * 1. Orientation  2. Soft skills  3. Learning resources  4. Career roadmap
 * Gated by an active Premium Preview / Premium plan.
 */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Compass, Map, Sprout, TrendingUp } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DemoBadge from "@/components/shared/DemoBadge";
import ErrorState from "@/components/shared/ErrorState";
import PageLoader from "@/components/shared/PageLoader";
import FieldMatchCard from "@/components/results/FieldMatchCard";
import SoftSkillCard from "@/components/results/SoftSkillCard";
import StrengthsBadges from "@/components/results/StrengthsBadges";
import ResourceList from "@/components/resources/ResourceList";
import WeeklyChallengeCard from "@/components/resources/WeeklyChallengeCard";
import RoadmapTasks from "@/components/dashboard/RoadmapTasks";
import { api, demoBackend } from "@/lib/api";
import { useRequireAuth } from "@/lib/auth-client";
import { canViewPremiumResult } from "@/lib/access";
import { useAssessmentStore } from "@/lib/assessment-store";
import type { LatestResult, TrialStatus } from "@/lib/types";
import { RF } from "@/components/design/space";
import SectionTitle from "@/components/design/SectionTitle";
import PageContainer from "@/components/shared/PageContainer";
import RafiLogo from "@/components/ui/RafiLogo";
import { useI18n } from "@/lib/i18n";

/** Sentinel for failures without a server message; rendered as a translated fallback. */
const LOAD_FAILED = "__load_failed__";
/** Sentinel for "no demo result available"; rendered as a translated message. */
const NO_DEMO = "__no_demo__";

export default function PremiumResultPage() {
  const { session, loading } = useRequireAuth();
  const router = useRouter();
  const store = useAssessmentStore();
  const { t, locale } = useI18n();

  const [result, setResult] = useState<LatestResult | null>(null);
  const [trial, setTrial] = useState<TrialStatus | null>(null);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(true);

  const load = useCallback(() => {
    setFetching(true);
    setError("");
    Promise.all([api.results.latest(), api.trial.status()])
      .then(([r, t]) => {
        setResult(r);
        setTrial(t);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : LOAD_FAILED))
      .finally(() => setFetching(false));
  }, []);

  useEffect(() => {
    if (session) load();
  }, [session, load]);

  const toggleResource = useCallback(
    (id: string, completed: boolean) => {
      // Optimistic update, then persist (mock fallback automatic).
      setResult((prev) =>
        prev
          ? {
              ...prev,
              result: {
                ...prev.result,
                resources: prev.result.resources.map((r) => (r.id === id ? { ...r, completed } : r)),
              },
            }
          : prev
      );
      api.progress.resource(id, completed).catch(() => undefined);
    },
    []
  );

  const toggleRoadmap = useCallback((id: string, completed: boolean) => {
    setResult((prev) =>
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

  /* Access gates */
  useEffect(() => {
    if (fetching || !trial) return;
    if (!canViewPremiumResult(trial)) router.replace("/trial");
  }, [trial, fetching, router]);

  useEffect(() => {
    if (fetching || !result || !trial) return;
    if (!canViewPremiumResult(trial)) return;
    if (!result) {
      router.replace("/assessment/basic");
    } else if (result.kind === "free") {
      router.replace("/assessment/advanced");
    }
  }, [result, trial, fetching, router]);

  if (loading || !session) return <PageLoader message={t("asm.loadingSpace")} />;
  if (fetching) return <PageLoader message={t("asm.prem.preparing")} />;

  if (error || !result || result.kind !== "premium") {
    return (
      <main>
        <PageContainer className={RF.pagepad}>
        <ErrorState
          title={t("asm.prem.unavailable")}
          description={
            error === LOAD_FAILED
              ? t("asm.loadError")
              : error === NO_DEMO
                ? t("asm.prem.noDemo")
                : error || t("asm.prem.notReady")
          }
          onRetry={load}
          onDemoFallback={() => {
            const demo = demoBackend.getLatestResult();
            if (demo) setResult(demo);
            else setError(NO_DEMO);
          }}
        />
        </PageContainer>
      </main>
    );
  }

  const { result: orientation } = result;
  const [primary, ...alternatives] = orientation.topFields;
  const roadmapDone = orientation.roadmap.filter((r) => r.completed).length;
  const resourcesDone = orientation.resources.filter((r) => r.completed).length;

  const pick = (fr: string, en: string, ar: string) =>
    locale === "ar" ? ar : locale === "en" ? en : fr;
  const textAction =
    "group inline-flex min-h-11 items-center gap-2 py-2 text-sm font-extrabold text-foreground transition-colors duration-200 hover:text-orange-700 dark:hover:text-orange-300";
  const tabTrigger =
    "h-auto flex-none rounded-none border-0 border-b-2 border-transparent bg-transparent px-1 py-3 text-sm font-extrabold text-[#5b6654] shadow-none data-[state=active]:border-orange-500 data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none dark:text-[#a9b59e] dark:data-[state=active]:border-orange-500 dark:data-[state=active]:bg-transparent dark:data-[state=active]:text-foreground";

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
              {t("status.premium")}
              <DemoBadge />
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

        {result.source === "fallback" && (
          <p
            className="mt-8 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300"
            role="note"
          >
            {t("asm.fallbackNoticeSafe")}
          </p>
        )}

        {/* Profile summary + strengths — ruled block */}
        <section className={`mt-14 border-t ${RF.hairline} pt-10`}>
          <h2 className={`${RF.h3} text-foreground`}>
            {primary ? primary.name : t("asm.prem.yourOrientation")}
          </h2>
          <p className={`${RF.body} mt-3 max-w-3xl text-muted-foreground`}>
            {orientation.profileSummary}
          </p>
          <h3 className="mt-8 text-sm font-extrabold text-[#4c8067] dark:text-[#77a58b]">
            {t("asm.prem.strengths")}
          </h3>
          <div className="mt-3">
            <StrengthsBadges strengths={orientation.strengths} />
          </div>
        </section>

        {/* ------------------------- 4 sections ------------------------- */}
        <Tabs defaultValue="orientation" className="mt-16 w-full">
          <TabsList
            className={`flex h-auto w-full flex-wrap justify-start gap-x-8 gap-y-1 rounded-none border-b ${RF.hairline} bg-transparent p-0 text-muted-foreground`}
            aria-label={t("asm.prem.tabsLabel")}
          >
            <TabsTrigger value="orientation" className={tabTrigger}><Compass className="h-4 w-4" aria-hidden />{t("asm.prem.tab.orientation")}</TabsTrigger>
            <TabsTrigger value="soft-skills" className={tabTrigger}><Sprout className="h-4 w-4" aria-hidden />{t("asm.prem.tab.softSkills")}</TabsTrigger>
            <TabsTrigger value="resources" className={tabTrigger}><BookOpen className="h-4 w-4" aria-hidden />{t("asm.prem.tab.resources")}</TabsTrigger>
            <TabsTrigger value="roadmap" className={tabTrigger}><Map className="h-4 w-4" aria-hidden />{t("asm.prem.tab.roadmap")}</TabsTrigger>
          </TabsList>

          {/* 1 — Orientation */}
          <TabsContent value="orientation" className="mt-12">
            {primary && (
              <FieldMatchCard
                field={primary}
                index={0}
                primary
                detailed
                saved={store.savedFields.includes(primary.id)}
                onToggleSave={() => store.toggleSavedField(primary.id)}
              />
            )}
            {alternatives.length > 0 && (
              <div>
                <h2 className="sr-only">{t("asm.prem.alternatives")}</h2>
                <div>
                  {alternatives.map((field, i) => (
                    <FieldMatchCard
                      key={field.id}
                      field={field}
                      index={i + 1}
                      detailed
                      saved={store.savedFields.includes(field.id)}
                      onToggleSave={() => store.toggleSavedField(field.id)}
                    />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* 2 — Soft skills */}
          <TabsContent value="soft-skills" className="mt-12">
            <SectionTitle
              title={pick(
                "Tes soft skills prioritaires",
                "Your priority soft skills",
                "مهاراتك الشخصية ذات الأولوية",
              )}
              description={t("asm.prem.softIntro")}
            />
            <div className="mt-12 grid gap-x-12 lg:grid-cols-3">
              {orientation.softSkillPriorities.map((skill) => (
                <SoftSkillCard
                  key={skill.id}
                  skill={skill}
                  completed={store.completedSoftSkillActions.includes(skill.id)}
                  onToggleComplete={() => store.toggleSoftSkillAction(skill.id)}
                />
              ))}
            </div>
          </TabsContent>

          {/* 3 — Resources */}
          <TabsContent value="resources" className="mt-12 space-y-8">
            {orientation.softSkillPriorities[0] && (
              <WeeklyChallengeCard
                challenge={orientation.softSkillPriorities[0]}
                completed={store.weeklyChallengeCompleted}
                onToggle={(done) => store.setWeeklyChallengeCompleted(done)}
              />
            )}
            <div className="flex items-center justify-between">
              <h2 className={`${RF.h3} text-foreground`}>{t("asm.prem.resourcesTitle")}</h2>
              <span className="text-xs font-semibold text-muted-foreground">
                {t("asm.prem.resourcesDone", { done: resourcesDone, total: orientation.resources.length })}
              </span>
            </div>
            <ResourceList
              resources={orientation.resources}
              savedIds={store.savedResources}
              onToggleCompleted={toggleResource}
              onToggleSaved={store.toggleSavedResource}
            />
          </TabsContent>

          {/* 4 — Roadmap */}
          <TabsContent value="roadmap" className="mt-12 space-y-8">
            <div className={`border-t ${RF.hairline} pt-8`}>
              <div className="flex items-baseline justify-between gap-4">
                <h2 className={`${RF.h3} flex items-center gap-2 text-foreground`}>
                  <TrendingUp className="h-5 w-5 text-orange-600 dark:text-orange-400" aria-hidden />
                  {t("asm.prem.roadmapProgress")}
                </h2>
                <span className={`font-display ${RF.numMd} font-extrabold text-orange-600 dark:text-orange-400`}>
                  {Math.round((roadmapDone / Math.max(1, orientation.roadmap.length)) * 100)}%
                </span>
              </div>
              <div
                className="qe-progress mt-3 h-1.5 rounded-full bg-[#d8ded0] dark:bg-[#263126]"
                role="progressbar"
                aria-valuenow={Math.round((roadmapDone / Math.max(1, orientation.roadmap.length)) * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t("asm.prem.roadmapProgress")}
              >
                <div
                  className="qe-progress-fill"
                  style={{ width: `${(roadmapDone / Math.max(1, orientation.roadmap.length)) * 100}%` }}
                />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {t(roadmapDone > 1 ? "asm.prem.milestones.other" : "asm.prem.milestones.one", {
                  done: roadmapDone,
                  total: orientation.roadmap.length,
                })}
              </p>
            </div>
            <RoadmapTasks steps={orientation.roadmap} onToggle={toggleRoadmap} />
          </TabsContent>
        </Tabs>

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
          <Link href="/assessment/advanced" className={textAction}>
            <span className="border-b-2 border-orange-500 pb-0.5">
              {pick("Refaire l'évaluation", "Retake the assessment", "إعادة التقييم")}
            </span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
          </Link>
          <Link href="/dashboard" className={textAction}>
            <span className="border-b-2 border-orange-500 pb-0.5">{t("asm.prem.openDashboard")}</span>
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
