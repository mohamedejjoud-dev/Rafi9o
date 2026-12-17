/**
 * Rafi9i — ProductPreview (space HomePage ProductPreview)
 * Underline tabs over ruled rows: rf-h3 name, rf-small sub, rf-num-lg
 * orange rate, rate bar. Roadmap rows carry the status circles.
 * Demo rates are spread out on purpose so the ranking is readable.
 */
"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Clock } from "lucide-react";
import PageContainer from "@/components/shared/PageContainer";
import SectionTitle from "@/components/design/SectionTitle";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";
import { SpaceReveal } from "@/components/marketing/space-motion";

type Tab = "orientation" | "skills" | "roadmap";

const TABS: { id: Tab; label: string }[] = [
  { id: "orientation", label: "preview.tab1" },
  { id: "skills", label: "preview.tab2" },
  { id: "roadmap", label: "preview.tab3" },
];

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Animated counter: eases from the previous value to the new one. */
function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(() => (prefersReducedMotion() ? value : 0));
  const fromRef = useRef(0);
  useEffect(() => {
    if (prefersReducedMotion()) { setDisplay(value); fromRef.current = value; return; }
    const from = fromRef.current;
    if (from === value) { setDisplay(value); return; }
    let raf = 0;
    let start = 0;
    const dur = 650;
    const settle = window.setTimeout(() => { setDisplay(value); fromRef.current = value; }, dur + 150);
    const tick = (now: number) => {
      if (!start) start = now;
      const k = Math.max(0, Math.min(1, (now - start) / dur));
      const eased = 1 - Math.pow(2, -10 * k);
      const current = from + (value - from) * (k === 1 ? 1 : eased);
      setDisplay(Math.round(current));
      fromRef.current = current;
      if (k < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(settle); };
  }, [value]);
  return <span className="tabular-nums">{display}{suffix}</span>;
}

/** Space RateBar: fill grows from 0 on mount (sand-200 / pine-700 track). */
function RateBar({ value }: { value: number }) {
  const [width, setWidth] = useState(() => (prefersReducedMotion() ? value : 0));
  useEffect(() => {
    const raf = requestAnimationFrame(() => setWidth(value));
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <div
      className="qe-progress mt-2.5 h-1.5 rounded-full bg-[#d8ded0] dark:bg-[#4f6049]"
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="qe-progress-fill"
        style={{ width: `${Math.min(100, Math.max(0, width))}%` }}
      />
    </div>
  );
}

export default function ProductPreview() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<Tab>("orientation");

  const schools = [
    { name: "UM6P Benguerir", sub: "School of Computer Science / EMINES", rate: 92 },
    { name: "ENSIAS / EMI Rabat", sub: t("preview.csAiNetworks"), rate: 78 },
    { name: t("preview.ensa11"), sub: t("preview.prepIntegrated"), rate: 64 },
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

  const rows = activeTab === "orientation" ? schools : skills;

  return (
    <section id="apercu-produit" aria-labelledby="apercu-titre" className={`${RF.section} scroll-mt-20`}>
      <PageContainer>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <SpaceReveal><SectionTitle id="apercu-titre" title={t("preview.title")} /></SpaceReveal>
          <span className="shrink-0 text-xs font-bold text-[#5b6654] dark:text-[#a9b59e]">{t("preview.demo")}</span>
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
              data-active={activeTab === tab.id}
              className={`hrp-tab cursor-pointer pb-3 text-base font-extrabold ${
                activeTab === tab.id
                  ? "text-foreground"
                  : "text-[#5b6654] hover:text-orange-700 dark:text-[#a9b59e] dark:hover:text-orange-300"
              }`}
            >
              {t(tab.label)}
            </button>
          ))}
        </div>

        <div key={activeTab} className="hrp-slide-next">
          {activeTab !== "roadmap" ? (
            <ul>
              {rows.map((s, si) => (
                <li key={s.name} className={`qe-rise ${RF.row} border-b ${RF.hairline}`} style={{ "--d": `${si * 0.05}s` } as CSSProperties}>
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <p className={`${RF.h3} text-foreground`}>{s.name}</p>
                      <p className={`${RF.small} mt-1 text-[#5b6654] dark:text-[#a9b59e]`}>{s.sub}</p>
                    </div>
                    <span className={`${RF.numLg} shrink-0 text-orange-600 dark:text-orange-400`}>
                      <AnimatedNumber value={s.rate} suffix="%" />
                    </span>
                  </div>
                  <RateBar value={s.rate} />
                </li>
              ))}
            </ul>
          ) : (
            <ol>
              {roadmap.map((r, ri) => (
                <li
                  key={r.step}
                  className={`qe-rise ${RF.row} flex items-center gap-5 border-b ${RF.hairline}`}
                  style={{ "--d": `${ri * 0.05}s` } as CSSProperties}
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                      r.done
                        ? "bg-orange-500 text-[#0b0f0d] dark:text-[#0e130f]"
                        : r.active
                          ? "border-2 border-orange-500 text-orange-600 dark:text-orange-400"
                          : "border border-[#7d8a72] text-[#67735e] dark:border-[#4f6049] dark:text-[#a9b59e]"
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
                    <p className="text-sm text-[#5b6654] dark:text-[#a9b59e]">{r.date}</p>
                  </div>
                  <span
                    className={`shrink-0 text-sm font-extrabold ${
                      r.done
                        ? "text-[#3e4a41] dark:text-[#93b29b]"
                        : r.active
                          ? "text-orange-700 dark:text-orange-300"
                          : "text-[#67735e] dark:text-[#8b9780]"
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
