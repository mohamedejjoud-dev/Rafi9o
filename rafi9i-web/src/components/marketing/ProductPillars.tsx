/**
 * Rafi9i — ProductPillars (space HomePage pillars)
 * Three ruled columns under an rf-h2, spotlight recede, text action.
 */
"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageContainer from "@/components/shared/PageContainer";
import SectionTitle from "@/components/design/SectionTitle";
import { RF } from "@/components/design/space";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import { useI18n } from "@/lib/i18n";
import { SpaceBend, SpaceReveal } from "@/components/marketing/space-motion";

const PILLARS = [
  { title: "pillars.card1.title", text: "home.features.f1", href: "/orientation" },
  { title: "pillars.card2.title", text: "home.features.f2", href: "/soft-skills" },
  { title: "pillars.card3.title", text: "home.features.f3", href: PRODUCT_ROUTES.dashboard },
] as const;

export default function ProductPillars() {
  const { t, locale } = useI18n();
  const explore = locale === "ar" ? "اكتشف" : locale === "en" ? "Explore" : "Découvrir";

  return (
    <section aria-labelledby="piliers-titre" className={RF.section}>
      <PageContainer>
        <SpaceReveal><SectionTitle id="piliers-titre" title={t("home.features.title")} /></SpaceReveal>
        <div className="qe-spot mt-14 grid gap-12 md:grid-cols-3">
          {PILLARS.map((pillar, i) => (
            <SpaceReveal key={pillar.title} variant="diagonal" delay={i * 0.09} className="h-full">
            <SpaceBend max={3} className="h-full">
            <article className="flex h-full flex-col border-t-2 border-foreground pt-7">
              <h3 className={`${RF.h3} text-foreground`}>{t(pillar.title)}</h3>
              <p className={`${RF.body} mt-3 max-w-xs text-[#414c3d] dark:text-[#c9d2c0]`}>{t(pillar.text)}</p>
              <Link
                href={pillar.href}
                className="group mt-auto inline-flex items-center gap-2 self-start py-2 pt-5 text-sm font-extrabold text-foreground transition-colors duration-200 hover:text-orange-700 dark:hover:text-orange-300"
              >
                <span className="border-b-2 border-orange-500 pb-0.5">{explore}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                  aria-hidden
                />
              </Link>
            </article>
            </SpaceBend>
            </SpaceReveal>
          ))}
        </div>
      </PageContainer>
    </section>
  );
}
