"use client";

/**
 * Rafi9i — PricingCard (Space PricingColumns article): the free
 * plan is a ruled column (border-t-2, no card), Premium is the ink
 * rf-panel on the stack sheet. Price at rf-num-xl, plan name at
 * text-base, check-marked features, rf-btn-std CTA.
 */
import { Check } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "./Buttons";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

export interface PricingCardProps {
  name: string;
  /** Human price label. */
  price: string | null;
  pricePeriod?: string;
  recommendationLabel?: string;
  unavailableLabel?: string;
  description: string;
  features: string[];
  cta: { href: string; label: string };
  highlighted?: boolean;
  badge?: string;
}

export default function PricingCard({
  name,
  price,
  pricePeriod,
  recommendationLabel,
  unavailableLabel,
  description,
  features,
  cta,
  highlighted = false,
  badge,
}: PricingCardProps) {
  const { t } = useI18n();
  const label = badge ?? (highlighted ? recommendationLabel ?? t("pricing.recommended") : undefined);

  const article = (
    <article
      className={
        highlighted
          ? `${RF.panel} ${RF.panelBg} ${RF.onPanel} relative flex h-full w-full flex-col`
          : "flex h-full flex-col border-t-2 border-foreground pt-8 sm:pt-11 lg:pt-[3.25rem]"
      }
    >
      <div className="flex min-h-7 items-center justify-between gap-3">
        <h3
          className={`text-base font-extrabold ${
            highlighted ? "!text-orange-400" : "text-foreground"
          }`}
        >
          {name}
        </h3>
        {label && (
          <span className="rounded-full bg-orange-500 px-3 py-1 text-xs font-extrabold text-[#0b0f0d] dark:text-[#0e130f]">
            {label}
          </span>
        )}
      </div>
      <p className="mt-3 flex items-baseline gap-2">
        {price ? (
          <>
            <span className={`${RF.numXl} ${highlighted ? "" : "text-foreground"}`}>{price}</span>
            <span
              className={`text-sm font-bold ${
                highlighted ? RF.onPanelDim : "text-[#5b6654] dark:text-[#a9b59e]"
              }`}
            >
              {pricePeriod ?? t("pricing.freePeriod")}
            </span>
          </>
        ) : (
          <span className="text-2xl font-extrabold text-orange-600 dark:text-orange-400">
            {unavailableLabel ?? t("status.soon")}
          </span>
        )}
      </p>
      <p
        className={`${RF.small} mt-3 max-w-sm ${
          highlighted ? RF.onPanelDim : "text-[#414c3d] dark:text-[#c9d2c0]"
        }`}
      >
        {description}
      </p>
      <ul className="mt-7 flex-1 space-y-3">
        {features.map((feature) => (
          <li
            key={feature}
            className={`flex items-start gap-2.5 text-sm font-medium ${
              highlighted
                ? "text-[#f5f6f3] dark:text-[#eef1ea]"
                : "text-[#333b31] dark:text-[#dde1d8]"
            }`}
          >
            <Check
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                highlighted ? "text-orange-400" : "text-orange-600 dark:text-orange-400"
              }`}
              strokeWidth={3}
              aria-hidden
            />
            {feature}
          </li>
        ))}
      </ul>
      <div className="mt-9">
        {highlighted ? (
          <PrimaryButton href={cta.href} tone="orange" size="lg" className="w-full sm:w-auto">
            {cta.label}
          </PrimaryButton>
        ) : (
          <SecondaryButton href={cta.href} size="lg" className="w-full sm:w-auto">
            {cta.label}
          </SecondaryButton>
        )}
      </div>
    </article>
  );

  if (!highlighted) return article;
  return <div className="qe-stack relative flex h-full rounded-[1.25rem]">{article}</div>;
}
