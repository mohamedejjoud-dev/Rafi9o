/**
 * Rafi9i — PricingPreview (space HomePage pricing + PricingColumns)
 * Ruled section top, rf-h2, full-shell columns at mt-14.
 */
"use client";

import PageContainer from "@/components/shared/PageContainer";
import PricingColumns from "@/components/marketing/PricingColumns";
import SectionTitle from "@/components/design/SectionTitle";
import { RF } from "@/components/design/space";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import { useI18n } from "@/lib/i18n";
import { SpaceReveal } from "@/components/marketing/space-motion";

export default function PricingPreview() {
  const { t } = useI18n();

  return (
    <section aria-labelledby="tarifs-titre" className={`${RF.section} border-t ${RF.hairline}`}>
      <PageContainer>
        <SpaceReveal><SectionTitle id="tarifs-titre" title={t("home.pricing.title")} /></SpaceReveal>
        <div className="mt-14">
          <PricingColumns
            free={{
              name: t("pricing.home.free.name"),
              price: t("pub.price.free"),
              period: t("pricing.freePeriod"),
              description: t("pricing.home.free.description"),
              features: [
                t("pricing.free.feature1"),
                t("pricing.free.feature2"),
                t("pricing.free.feature3"),
              ],
              cta: { href: PRODUCT_ROUTES.register, label: t("pricing.home.free.button") },
            }}
            premium={{
              name: t("pricing.home.premium.name"),
              price: t("premium.price"),
              period: t("pricing.month"),
              description: t("pricing.home.premium.description"),
              features: [
                t("pricing.home.premium.feature2"),
                t("pricing.home.premium.feature4"),
                t("pricing.home.premium.feature5"),
              ],
              cta: { href: "/pricing", label: t("pricing.home.premium.button"), arrow: true },
              recommendedLabel: t("pricing.recommended"),
              note: t("pricing.available"),
            }}
          />
        </div>
      </PageContainer>
    </section>
  );
}
