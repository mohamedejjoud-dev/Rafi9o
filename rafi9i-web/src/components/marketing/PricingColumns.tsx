"use client";

/**
 * Space PricingColumns: free plan as a ruled column (border-t-2, no
 * card), premium as the ink rf-panel on the qe-stack sheet. Prices at
 * rf-num-xl, plan names at text-base, features ruled by check marks.
 * Spotlight: the column not hovered recedes.
 */
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { RF } from "@/components/design/space";

export interface PricingColumnData {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: { href: string; label: string; arrow?: boolean };
  recommendedLabel?: string;
  note?: string;
}

function FeatureList({ features, dark = false }: { features: string[]; dark?: boolean }) {
  return (
    <ul className="mt-7 flex-1 space-y-3">
      {features.map((f) => (
        <li
          key={f}
          className={`flex items-start gap-2.5 text-sm font-medium ${
            dark ? "text-[#f5f6f3] dark:text-[#eef1ea]" : "text-[#333b31] dark:text-[#dde1d8]"
          }`}
        >
          <Check
            className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-orange-400" : "text-orange-600 dark:text-orange-400"}`}
            strokeWidth={3}
            aria-hidden
          />
          {f}
        </li>
      ))}
    </ul>
  );
}

export default function PricingColumns({
  free, premium,
}: { free: PricingColumnData; premium: PricingColumnData }) {
  return (
    <div className="qe-spot grid items-stretch gap-12 md:grid-cols-2">
      <article className="flex flex-col border-t-2 border-foreground pt-8 sm:pt-11 lg:pt-[3.25rem]">
        <div className="flex min-h-7 items-center justify-between gap-3">
          <h3 className="text-base font-extrabold text-foreground">{free.name}</h3>
        </div>
        <p className="mt-3 flex items-baseline gap-2">
          <span className={`${RF.numXl} text-foreground`}>{free.price}</span>
          <span className="text-sm font-bold text-[#5b6654] dark:text-[#a9b59e]">{free.period}</span>
        </p>
        <p className={`${RF.small} mt-3 max-w-sm text-[#414c3d] dark:text-[#c9d2c0]`}>{free.description}</p>
        <FeatureList features={free.features} />
        <div className="mt-9">
          <Link href={free.cta.href} className={`${RF.btnStd} hrp-btn w-full border border-[#7d8a72] bg-transparent text-foreground hover:border-[#111613] dark:border-[#64755a] dark:hover:border-[#eef1ea] sm:w-auto`}>
            {free.cta.label}
          </Link>
        </div>
      </article>

      <div className="qe-stack relative flex rounded-[1.25rem]">
        <article className={`${RF.panel} ${RF.panelBg} ${RF.onPanel} relative flex w-full flex-col`}>
          <div className="flex min-h-7 items-center justify-between gap-3">
            <h3 className="text-base font-extrabold !text-orange-400">{premium.name}</h3>
            {premium.recommendedLabel && (
              <span className="rounded-full bg-orange-500 px-3 py-1 text-xs font-extrabold text-[#111613]">
                {premium.recommendedLabel}
              </span>
            )}
          </div>
          <p className="mt-3 flex items-baseline gap-2">
            <span className={RF.numXl}>{premium.price}</span>
            <span className={`text-sm font-bold ${RF.onPanelDim}`}>{premium.period}</span>
          </p>
          <p className={`${RF.small} ${RF.onPanelDim} mt-3 max-w-sm`}>{premium.description}</p>
          <FeatureList features={premium.features} dark />
          <div className="mt-9">
            <Link href={premium.cta.href} className={`${RF.btnStd} ${RF.btnOrange} hrp-btn w-full sm:w-auto`}>
              {premium.cta.label}
              {premium.cta.arrow && <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />}
            </Link>
            {premium.note && (
              <p className="mt-3 text-xs font-extrabold text-orange-300">{premium.note}</p>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
