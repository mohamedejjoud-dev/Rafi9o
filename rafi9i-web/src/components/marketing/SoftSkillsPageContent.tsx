"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PageContainer from "@/components/shared/PageContainer";
import { RF } from "@/components/design/space";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import { useI18n } from "@/lib/i18n";
import { getSoftSkillsCatalog } from "@/lib/mocks";
import { useSession } from "@/lib/auth-client";
import PageHeader from "@/components/design/PageHeader";
import { SpaceMotionStyles } from "@/components/marketing/space-motion";

const LOCAL_CSS = `
.pub-step{transition:opacity .3s cubic-bezier(.23,1,.32,1),transform .35s cubic-bezier(.23,1,.32,1),background-color .25s ease}
@media(hover:hover) and (pointer:fine){.pub-steps:hover .pub-step:not(:hover){opacity:.7}}
@media(prefers-reduced-motion:reduce){.pub-steps:hover .pub-step:not(:hover){opacity:1}.pub-step{transition:none}}
`;

/** Animated counter, space AnimatedNumber (650ms ease-out-expo). */
function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(() => (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? value : 0));
  const fromRef = useRef(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      fromRef.current = value;
      return;
    }
    const from = fromRef.current;
    if (from === value) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    let start = 0;
    const dur = 650;
    const settle = window.setTimeout(() => {
      setDisplay(value);
      fromRef.current = value;
    }, dur + 150);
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
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
    };
  }, [value]);
  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

/**
 * Soft Skills page — 1:1 with space SoftSkillsPage: PageShell header (02),
 * hint, staircase of the catalog skills sorted ascending by level
 * (orange % numeral + progress bar, reason + "Cette semaine —" action
 * when open), one auto-width CTA. No other sections.
 */
export default function SoftSkillsPageContent() {
  const { locale, dir } = useI18n();
  const { session } = useSession();
  const [openSkill, setOpenSkill] = useState<string | null>(null);

  const isAr = locale === "ar";
  const isEn = locale === "en";
  const pick = (fr: string, en: string, ar: string) => (isAr ? ar : isEn ? en : fr);

  const skills = getSoftSkillsCatalog(locale)
    .slice()
    .sort((a, b) => a.currentLevel - b.currentLevel);

  return (
    <PageContainer className={RF.pagepad} dir={dir}>
      <SpaceMotionStyles />
      <style>{LOCAL_CSS}</style>
      <Breadcrumbs
        items={[
          { name: pick("Accueil", "Home", "الرئيسية"), path: "/" },
          { name: pick("Soft skills", "Soft Skills", "المهارات الشخصية"), path: "/soft-skills" },
        ]}
      />

      <PageHeader
        index="02"
        title={pick(
          "Les compétences qui font la différence.",
          "The skills that make the difference.",
          "المهارات التي تصنع الفارق.",
        )}
        description={pick(
          "Communiquer, s'organiser, coopérer, rebondir. Elles comptent autant que les notes — et elles se travaillent.",
          "Communicating, organizing, collaborating, adapting. They matter as much as grades — and they can be trained.",
          "التواصل، التنظيم، العمل الجماعي، المرونة. لها وزن النقط نفسه — وقابلة للتدريب.",
        )}
      />

      <p className="mt-14 text-sm font-semibold text-[#5b6654] dark:text-[#a9b59e]">
        {pick(
          "L'escalier de tes compétences, de la plus fragile à la plus solide. Touche une marche pour voir comment la monter.",
          "Your skills staircase, from the shakiest step to the strongest. Tap a step to see how to climb it.",
          "سلّم مهاراتك، من الأضعف إلى الأقوى. المس درجة لترى كيف تصعدها.",
        )}
      </p>
      <ol className="pub-steps mt-8">
        {skills.map((s, i) => {
          const open = (openSkill ?? skills[0]?.id) === s.id;
          return (
            <li
              key={s.id}
              className="pub-step"
              style={{ marginInlineStart: `min(${i * 5}%, ${i * 2.75}rem)` }}
            >
              <article
                className={`border-t-2 py-5 pe-1 transition-colors duration-300 ${
                  open ? "border-orange-500" : "border-[#bcc7ae] dark:border-[#4f6049]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenSkill(s.id)}
                  onFocus={() => setOpenSkill(s.id)}
                  className="flex w-full cursor-pointer items-baseline gap-4 text-start"
                >
                  <span
                    className={`qe-numeral flex h-10 w-10 shrink-0 translate-y-1 items-center justify-center self-center rounded-full text-sm transition-colors duration-300 ${
                      open
                        ? "bg-orange-500 text-[#111613]"
                        : "bg-[#d8ded0]/70 text-[#5b6654] dark:bg-[#263126] dark:text-[#a9b59e]"
                    }`}
                    aria-hidden
                  >
                    {i + 1}
                  </span>
                  <span
                    className={`min-w-0 flex-1 font-extrabold leading-snug text-foreground transition-[font-size] duration-300 ${
                      open ? "text-2xl sm:text-3xl" : "text-[1.0625rem]"
                    }`}
                  >
                    {s.name}
                  </span>
                  <span
                    className={`font-display shrink-0 font-extrabold text-orange-600 transition-[font-size] duration-300 dark:text-orange-400 ${
                      open ? RF.numLg : RF.numMd
                    }`}
                  >
                    <AnimatedNumber value={s.currentLevel} suffix="%" />
                  </span>
                </button>
                <div
                  className="ms-14 mt-3 h-1.5 overflow-hidden rounded-full bg-[#d8ded0] dark:bg-[#4f6049]"
                  role="progressbar"
                  aria-valuenow={s.currentLevel}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={s.name}
                >
                  <div
                    className="h-full rounded-full bg-orange-500 transition-[width] duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                    style={{ width: `${s.currentLevel}%` }}
                  />
                </div>
                <div className="hrp-expand" data-open={open}>
                  <div>
                    <div className="hrp-expand-inner ms-14 max-w-2xl pb-2 pt-4">
                      <p className={`${RF.small} text-[#414c3d] dark:text-[#c9d2c0]`}>{s.reason}</p>
                      <p className="mt-3 text-sm font-semibold leading-relaxed text-foreground">
                        <span className="text-orange-600 dark:text-orange-400">
                          {pick("Cette semaine — ", "This week — ", "هذا الأسبوع — ")}
                        </span>
                        {s.action}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
      <Link
        href={session ? "/dashboard/soft-skills" : PRODUCT_ROUTES.register}
        className={`${RF.btnStd} ${RF.btnInk} hrp-btn group mt-10`}
      >
        {pick("Travailler mes soft skills", "Work on my soft skills", "طوّر مهاراتي الشخصية")}
        <ArrowRight className="h-5 w-5 transition-transform duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-[3px] rtl:rotate-180 rtl:group-hover:-translate-x-[3px] motion-reduce:transition-none" aria-hidden />
      </Link>
    </PageContainer>
  );
}
