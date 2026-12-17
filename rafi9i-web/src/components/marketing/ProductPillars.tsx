/**
 * Rafi9i — ProductPillars
 * The three things a student gets, one line each.
 */
"use client";

import { Handshake, Route, School } from "lucide-react";
import PageContainer from "@/components/shared/PageContainer";
import SectionHeading from "@/components/shared/SectionHeading";
import { useI18n } from "@/lib/i18n";

const PILLARS = [
  { icon: School, title: "pillars.card1.title", text: "home.features.f1" },
  { icon: Handshake, title: "pillars.card2.title", text: "home.features.f2" },
  { icon: Route, title: "pillars.card3.title", text: "home.features.f3" },
] as const;

export default function ProductPillars() {
  const { t } = useI18n();

  return (
    <section aria-labelledby="piliers-titre" className="py-20 sm:py-24">
      <PageContainer>
        <SectionHeading
          id="piliers-titre"
          eyebrow={t("home.features.eyebrow")}
          title={t("home.features.title")}
        />

        <div className="qe-spotlight-group mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
          {PILLARS.map((pillar, i) => (
            <article key={pillar.title} className="qe-spotlight-item border-t-2 border-foreground pt-6">
              <div className="flex items-baseline justify-between">
                <span className="qe-numeral text-5xl text-orange-600 dark:text-orange-400">{String(i + 1).padStart(2, "0")}</span>
                <pillar.icon className="h-6 w-6 text-foreground" aria-hidden />
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold text-foreground">{t(pillar.title)}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{t(pillar.text)}</p>
            </article>
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
