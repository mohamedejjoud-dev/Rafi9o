/**
 * Rafi9i — HowItWorks
 * Three steps, a few words each.
 */
"use client";

import { ClipboardCheck, Flag, GraduationCap } from "lucide-react";
import PageContainer from "@/components/shared/PageContainer";
import SectionHeading from "@/components/shared/SectionHeading";
import { useI18n } from "@/lib/i18n";

const STEPS = [
  { icon: ClipboardCheck, title: "home.how.s1.title", text: "home.how.s1.text" },
  { icon: GraduationCap, title: "home.how.s2.title", text: "home.how.s2.text" },
  { icon: Flag, title: "home.how.s3.title", text: "home.how.s3.text" },
] as const;

export default function HowItWorks() {
  const { t } = useI18n();

  return (
    <section aria-labelledby="etapes-titre" className="qe-diagonal bg-[#141a15] py-24 text-stone-100 dark:bg-[#0a0f0b] sm:py-32">
      <PageContainer>
        <SectionHeading
          id="etapes-titre"
          eyebrow={t("home.how.eyebrow")}
          title={t("home.how.title")}
          tone="dark"
        />

        <ol className="qe-spotlight-group mt-14">
          {STEPS.map((step, index) => (
            <li key={step.title} className="qe-spotlight-item grid items-baseline gap-3 border-t border-white/15 py-8 sm:grid-cols-[6rem_1fr_1fr] sm:gap-8">
              <span className="qe-numeral text-5xl text-orange-400">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="flex items-center gap-3 font-display text-2xl font-bold text-white">
                <step.icon className="h-6 w-6 shrink-0 text-orange-400" aria-hidden />
                {t(step.title)}
              </h3>
              <p className="leading-relaxed text-stone-300">{t(step.text)}</p>
            </li>
          ))}
        </ol>
      </PageContainer>
    </section>
  );
}
