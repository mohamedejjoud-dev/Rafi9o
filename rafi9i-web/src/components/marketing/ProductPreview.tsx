/**
 * Rafi9i — Interactive Student Console
 * -------------------------------------
 * Interactive preview of the student dashboard:
 * Tabs: Écoles & Filières, Soft Skills, Roadmap Concours.
 * Demo rates are spread out on purpose so the ranking is readable.
 */
"use client";

import { useState } from "react";
import { Check, Clock, Compass, Cpu, GraduationCap, Handshake, Mic, Puzzle, Route, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import PageContainer from "@/components/shared/PageContainer";
import SectionHeading from "@/components/shared/SectionHeading";
import StatusBadge from "@/components/shared/StatusBadge";
import { useI18n } from "@/lib/i18n";

type Tab = "orientation" | "skills" | "roadmap";

const TABS: { id: Tab; icon: LucideIcon; label: string }[] = [
  { id: "orientation", icon: Compass, label: "preview.tab1" },
  { id: "skills", icon: Handshake, label: "preview.tab2" },
  { id: "roadmap", icon: Route, label: "preview.tab3" },
];

function RateBar({ value }: { value: number }) {
  return (
    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--qe-hairline)]" aria-hidden>
      <div className="h-full rounded-full bg-orange-500" style={{ width: `${value}%` }} />
    </div>
  );
}

export default function ProductPreview() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<Tab>("orientation");

  const schools = [
    { icon: GraduationCap, name: "UM6P Benguerir", sub: "School of Computer Science / EMINES", rate: 92, route: t("preview.admissionRoute") },
    { icon: Cpu, name: "ENSIAS / EMI Rabat", sub: t("preview.csAiNetworks"), rate: 78, route: t("preview.admissionPrepRoute") },
    { icon: Wrench, name: t("preview.ensa11"), sub: t("preview.prepIntegrated"), rate: 64, route: t("preview.estimatedThreshold") },
  ];

  const skills = [
    { icon: Puzzle, name: t("preview.problemSolving"), rate: 86 },
    { icon: Mic, name: t("preview.speaking"), rate: 58 },
    { icon: Clock, name: t("preview.timeManagement"), rate: 73 },
  ];

  const roadmap = [
    { step: t("preview.phase1"), date: `${t("preview.january")} 2026`, status: t("preview.validated"), done: true },
    { step: t("preview.phase2"), date: `${t("preview.aprilMay")} 2026`, status: t("preview.inProgress"), active: true },
    { step: t("preview.phase3"), date: `${t("preview.june")} 2026`, status: t("preview.upcoming") },
    { step: t("preview.phase4"), date: `${t("preview.july")} 2026`, status: t("preview.upcoming") },
  ];

  return (
    <section id="apercu-produit" aria-labelledby="apercu-titre" className="scroll-mt-20 py-20 sm:py-24">
      <PageContainer>
        <SectionHeading id="apercu-titre" eyebrow={t("preview.eyebrow")} title={t("preview.title")} />

        <div className="mt-12 border-t-2 border-foreground">
          {/* Top bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--qe-hairline)] py-4">
            <div className="flex items-center gap-1 rounded-full bg-[var(--qe-hairline)] p-1" role="tablist">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`qe-press flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold ${
                    activeTab === tab.id
                      ? "border-foreground bg-foreground text-background"
                      : "border-[var(--qe-hairline)] text-muted-foreground hover:border-orange-500 hover:text-foreground"
                  }`}
                >
                  <tab.icon className={`h-3.5 w-3.5 ${activeTab === tab.id ? "text-orange-500" : ""}`} aria-hidden />
                  <span>{t(tab.label)}</span>
                </button>
              ))}
            </div>
            <StatusBadge variant="demo" className="hidden sm:inline-flex">
              {t("preview.demo")}
            </StatusBadge>
          </div>

          <div className="py-8">
            {activeTab === "orientation" && (
              <div className="qe-spotlight-group grid gap-10 md:grid-cols-3 md:gap-12">
                {schools.map((school, index) => (
                  <div
                    key={school.name}
className="qe-spotlight-item border-t-2 border-foreground pt-6"
                  >
                    <div className="flex items-center justify-between">
                      <school.icon className="h-5 w-5 text-orange-500" aria-hidden />
                      <span className="qe-numeral text-4xl text-foreground">{school.rate}%</span>
                    </div>
                    <RateBar value={school.rate} />
                    <h3 className="mt-4 font-display text-xl font-bold text-foreground">{school.name}</h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">{school.sub}</p>
                    <p className="mt-4 border-t border-[var(--qe-hairline)] pt-3 text-sm font-medium text-muted-foreground">
                      {school.route}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "skills" && (
              <div className="qe-spotlight-group grid gap-10 md:grid-cols-3 md:gap-12">
                {skills.map((skill) => (
                  <div key={skill.name} className="qe-spotlight-item border-t-2 border-foreground pt-6">
                    <div className="flex items-center justify-between">
                      <skill.icon className="h-5 w-5 text-orange-500" aria-hidden />
                      <span className="qe-numeral text-4xl text-foreground">{skill.rate}%</span>
                    </div>
                    <RateBar value={skill.rate} />
                    <h3 className="mt-4 font-display text-xl font-bold text-foreground">{skill.name}</h3>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "roadmap" && (
              <ol>
                {roadmap.map((item, index) => (
                  <li
                    key={item.step}
className={`flex items-center justify-between gap-3 border-b border-[var(--qe-hairline)] py-5 ${!item.done && !item.active ? "opacity-70" : ""}`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          item.done
                            ? "bg-foreground text-background"
                            : item.active
                              ? "bg-orange-500 text-slate-950"
                              : "border border-[var(--qe-hairline)] text-muted-foreground"
                        }`}
                      >
                        {item.done ? <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden /> : index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-display text-xl font-bold text-foreground">{item.step}</p>
                        <p className="text-sm text-muted-foreground">{item.date}</p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-muted-foreground">{item.status}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
