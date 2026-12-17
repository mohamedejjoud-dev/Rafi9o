/**
 * Rafi9i — FinalCTA
 * One line, one button.
 */
"use client";

import PageContainer from "@/components/shared/PageContainer";
import { PrimaryButton } from "@/components/shared/Buttons";
import RafiLogo from "@/components/ui/RafiLogo";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function FinalCTA() {
  const { t } = useI18n();

  return (
    <section aria-labelledby="cta-finale-titre" className="pb-24 pt-4">
      <PageContainer>
        <div className="qe-stack grid items-center gap-10 bg-[#141a15] px-6 py-16 text-stone-100 dark:bg-[#1d271e] sm:px-12 sm:py-20 lg:grid-cols-[1fr_auto]">
          <div>


          <h2
            id="cta-finale-titre"
            className="max-w-2xl font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.05]"
          >
            {t("cta.title")} {t("cta.titleAccent")}.
          </h2>

          <p className="mt-4 text-sm font-semibold text-stone-300">{t("cta.badge")}</p>

          <PrimaryButton
            href={PRODUCT_ROUTES.register}
            size="lg"
            className="mt-8 w-full sm:w-auto"
          >
            <span>{t("cta.button")}</span>
            <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
          </PrimaryButton>
          </div>
          <RafiLogo iconOnly size={180} className="qe-mood-happy mx-auto shrink-0 lg:mx-0" />
        </div>
      </PageContainer>
    </section>
  );
}
