/**
 * Rafi9i — ProductPreview (space HomePage ProductPreview)
 * Underline tabs over ruled rows: rf-h3 name, rf-small sub, rf-num-lg
 * orange rate, rate bar. Roadmap rows carry the status circles.
 * Demo rates are spread out on purpose so the ranking is readable.
 */
"use client";

import { useState } from "react";
import { Check, Clock } from "lucide-react";
import PageContainer from "@/components/shared/PageContainer";
import SectionTitle from "@/components/design/SectionTitle";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

type Tab = "orientation" | "skills" | "roadmap";

const TABS: { id: Tab; label: string }[] = [
  { id: "orientation", label: "preview.tab1" },
  { id: "skills", label: "preview.tab2" },
  { id: "roadmap", label: "preview.tab3" },
];

function RateBar({ value }: { value: number }) {
  return (
    <div
      className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[var(--qe-hairline)]"
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-orange-500 transition-[width] duration-700"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export default function ProductPreview() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<Tab>("orientation");

  const schools = [
    { name: "UM6P Benguerir", sub: "School of Computer Science / EMINES", rate: 92, route: t("preview.admissionRoute") },
    { name: "ENSIAS / EMI Rabat", sub: t("preview.csAiNetworks"), rate: 78, route: t("preview.admissionPrepRoute") },
    { name: t("preview.ensa11"), sub: t("preview.prepIntegrated"), rate: 64, route: t("preview.estimatedThreshold") },
  ];

  const skills = [
    { name: t("preview.problemSolving"), sub: t("preview.problemSolvingDesc"), rate: 86 },
    { name: t("preview.speaking"), sub: t("preview.speakingDesc"), rate: 58 },
    { name: t("preview.timeManagement"), sub: t("preview.timeManagementDesc"), rate: 73 },
  ];

  const roadmap = [
    { step: t("preview.phase1"), date: `${t("preview.january")} 2026`, status: t("preview.validated"), done: true, active: false },
    { step: t("preview.phase2"), date: `${t("preview.aprilMay")} 2026`, status: t("preview.inProgress"), done: false, active: true },
    { step: t("preview.phase3"), date: `${t("preview.june")} 2026`, status: t("preview.upcoming"), done: false, active: false },
    { step: t("preview.phase4"), date: `${t("preview.july")} 2026`, status: t("preview.upcoming"), done: false, active: false },
  ];

  const rows =
    activeTab === "orientation"
      ? schools.map((s) => ({ name: s.name, sub: `${s.sub} · ${s.route}`, rate: s.rate }))
      : skills;

  return (
    <section id="apercu-produit" aria-labelledby="apercu-titre" className={`${RF.section} scroll-mt-20`}>
      <PageContainer>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <SectionTitle id="apercu-titre" title={t("preview.title")} />
          <span className="shrink-0 text-xs font-bold text-muted-foreground">{t("preview.demo")}</span>
        </div>

        <div
          className={`mt-12 flex flex-wrap gap-x-8 gap-y-2 border-b ${RF.hairline}`}
          role="tablist"
          aria-label={t("preview.title")}
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`qe-press relative pb-3 text-base font-extrabold after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-orange-500 after:transition-opacity ${
                activeTab === tab.id
                  ? "text-foreground after:opacity-100"
                  : "text-muted-foreground after:opacity-0 hover:text-orange-700 dark:hover:text-orange-300"
              }`}
            >
              {t(tab.label)}
            </button>
          ))}
        </div>

        <div key={activeTab}>
          {activeTab !== "roadmap" ? (
            <ul>
              {rows.map((s) => (
                <li key={s.name} className={`${RF.row} border-b ${RF.hairline}`}>
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <p className={`${RF.h3} text-foreground`}>{s.name}</p>
                      <p className={`${RF.small} mt-1 text-muted-foreground`}>{s.sub}</p>
                    </div>
                    <span className={`${RF.numLg} shrink-0 text-orange-600 dark:text-orange-400`}>
                      {s.rate}%
                    </span>
                  </div>
                  <RateBar value={s.rate} />
                </li>
              ))}
            </ul>
          ) : (
            <ol>
              {roadmap.map((r) => (
                <li
                  key={r.step}
                  className={`${RF.row} flex items-center gap-5 border-b ${RF.hairline}`}
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                      r.done
                        ? "bg-orange-500 text-[#111613]"
                        : r.active
                          ? "border-2 border-orange-500 text-orange-600 dark:text-orange-400"
                          : `border ${RF.hairline} text-muted-foreground`
                    }`}
                  >
                    {r.done ? (
                      <Check className="h-5 w-5" strokeWidth={3} aria-hidden />
                    ) : (
                      <Clock className="h-5 w-5" aria-hidden />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[1.0625rem] font-extrabold leading-snug text-foreground">
                      {r.step}
                    </p>
                    <p className="text-sm text-muted-foreground">{r.date}</p>
                  </div>
                  <span
                    className={`shrink-0 text-sm font-extrabold ${
                      r.done
                        ? "text-foreground"
                        : r.active
                          ? "text-orange-700 dark:text-orange-300"
                          : "text-muted-foreground opacity-70"
                    }`}
                  >
                    {r.status}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </PageContainer>
    </section>
  );
}
