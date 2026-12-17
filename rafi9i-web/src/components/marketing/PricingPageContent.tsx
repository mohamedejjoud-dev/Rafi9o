"use client";

/**
 * Space PricingPage: PageShell 04 → full PricingColumns (mt-14) →
 * preview/payment ruled pair (mt-16) → FAQ ruled accordion (mt-16,
 * heading-to-rows mt-12) → ink CTA panel (mt-16).
 */
import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/design/PageHeader";
import SectionTitle from "@/components/design/SectionTitle";
import PricingColumns from "@/components/marketing/PricingColumns";
import FinalCTA from "@/components/marketing/FinalCTA";
import { SpaceMotionStyles } from "@/components/marketing/space-motion";
import { RF } from "@/components/design/space";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import { useI18n } from "@/lib/i18n";
import { usePremium } from "@/lib/premium";

export default function PricingPageContent() {
  const { t } = useI18n();
  const { isPremium } = usePremium();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const faq = Array.from({ length: 6 }, (_, index) => ({
    question: t(`pricing.faq.q${index + 1}`),
    answer: t(`pricing.faq.a${index + 1}`),
  }));

  return (
    <PageContainer className={RF.pagepad}>
      <SpaceMotionStyles />
      <Breadcrumbs
        items={[
          { name: t("nav.home"), path: "/" },
          { name: t("nav.pricing"), path: "/pricing" },
        ]}
      />

      <PageHeader
        index="04"
        eyebrow={t("pricing.eyebrow")}
        title={t("pricing.title")}
        description={t("pricing.description")}
      />

      <div className="mt-14">
        <PricingColumns
          free={{
            name: t("pricing.free.name"),
            price: t("pub.price.free"),
            period: t("pricing.freePeriod"),
            description: t("pricing.free.description"),
            features: [1, 2, 3, 4, 5].map((i) => t(`pricing.free.feature${i}`)),
            cta: { href: PRODUCT_ROUTES.register, label: t("pricing.createAccount") },
          }}
          premium={{
            name: t("pricing.premium.name"),
            price: t("premium.price"),
            period: t("pricing.month"),
            description: t("pricing.premium.description"),
            features: [1, 2, 3, 4, 5, 6, 7].map((i) => t(`pricing.premium.feature${i}`)),
            cta: { href: "/trial", label: isPremium ? t("premium.active.title") : t("pricing.startTrial") },
            recommendedLabel: t("pricing.recommended"),
            note: t("pricing.available"),
          }}
        />
      </div>

      {isPremium && (
        <p
          className="mt-8 flex items-center gap-3 rounded-[1.25rem] bg-[#111613] px-6 py-5 text-sm font-semibold text-[#f5f6f3] dark:bg-[#1d271e] dark:text-[#eef1ea]"
          role="status"
        >
          <Check className="h-5 w-5 shrink-0 text-orange-400" aria-hidden />
          {t("premium.active.text")}
        </p>
      )}

      <div className="mt-16 grid gap-x-12 gap-y-10 md:grid-cols-2">
        <article className={`border-t ${RF.hairline} pt-7`}>
          <h3 className="text-[1.0625rem] font-extrabold leading-snug text-foreground">
            {t("pricing.preview.title")}
          </h3>
          <p className={`${RF.small} mt-2 max-w-md text-[#414c3d] dark:text-[#c9d2c0]`}>
            {t("pricing.preview.body")}
          </p>
        </article>
        <article className={`border-t ${RF.hairline} pt-7`}>
          <h3 className="text-[1.0625rem] font-extrabold leading-snug text-foreground">
            {t("pricing.payment.title")}
          </h3>
          <p className={`${RF.small} mt-2 max-w-md text-[#414c3d] dark:text-[#c9d2c0]`}>
            {t("pricing.payment.body")}
          </p>
        </article>
      </div>

      <section id="faq" aria-labelledby="faq-titre" className="mt-16 scroll-mt-20">
        <SectionTitle id="faq-titre" title={t("pricing.faq.title")} />
        <div className={`mt-12 border-t ${RF.hairline}`}>
          {faq.map((entry, i) => (
            <div key={entry.question} className={`border-b ${RF.hairline}`}>
              <button
                type="button"
                aria-expanded={openFaq === i}
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-start text-base font-extrabold text-foreground"
              >
                {entry.question}
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-orange-500 transition-transform duration-200 ${
                    openFaq === i ? "rotate-180" : ""
                  }`}
                  aria-hidden
                />
              </button>
              <div className="hrp-accordion" data-open={openFaq === i}>
                <div>
                  <p className={`${RF.small} max-w-2xl pb-7 text-[#414c3d] dark:text-[#c9d2c0]`}>
                    {entry.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-16">
        <FinalCTA embedded />
      </div>
    </PageContainer>
  );
}
