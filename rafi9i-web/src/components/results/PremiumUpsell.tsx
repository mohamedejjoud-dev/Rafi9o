/**
 * Rafi9i — Premium call-to-action (paid via WhatsApp, verified by an admin).
 * Space ResultsPage premium panel: ink rf-panel, rf-h2 title, orange
 * pill with the price, fox anchored to the panel's bottom edge.
 * The benefit list is the web's real offer copy, kept on-panel.
 */
"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { RF } from "@/components/design/space";
import RafiLogo from "@/components/ui/RafiLogo";
import { useI18n } from "@/lib/i18n";

const BENEFITS = [
  "premium.benefit.1.title",
  "premium.benefit.2.title",
  "premium.benefit.3.title",
  "premium.benefit.4.title",
  "premium.benefit.5.title",
  "premium.benefit.pay.title",
] as const;

export default function PremiumUpsell({ className = "" }: { className?: string }) {
  const { t } = useI18n();

  return (
    <section
      className={`${RF.panel} ${RF.panelBg} relative overflow-hidden ${className}`}
      aria-labelledby="premium-upsell-title"
    >
      <div className="relative flex items-end gap-4 sm:gap-8">
        <div className="min-w-0 flex-1">
          <h2 id="premium-upsell-title" className={`${RF.h2} ${RF.onPanelHeading} max-w-xl`}>
            {t("premium.title")}
          </h2>
          <p className={`mt-3 max-w-xl text-sm leading-relaxed ${RF.onPanelDim}`}>
            {t("premium.description")}
          </p>
          <ul className="mt-6 grid max-w-xl gap-x-10 gap-y-2.5 sm:grid-cols-2">
            {BENEFITS.map((key) => (
              <li key={key} className={`flex items-start gap-2 text-sm font-semibold ${RF.onPanel}`}>
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" strokeWidth={3} aria-hidden />
                {t(key)}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Link href="/pricing" className={`${RF.btnStd} ${RF.btnOrange}`}>
              {t("pricing.home.premium.button")} · {t("premium.price")}
            </Link>
            <Link
              href="/trial"
              className={`group inline-flex items-center gap-2 py-2 text-sm font-extrabold ${RF.onPanel} transition-colors duration-200 hover:text-orange-300`}
            >
              <span className="border-b-2 border-orange-500 pb-0.5">{t("ai.locked.cta")}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                aria-hidden
              />
            </Link>
          </div>
          <p className={`mt-4 text-xs font-semibold ${RF.onPanelMuted}`}>{t("premium.step3.text")}</p>
        </div>
        <span className="pointer-events-none -mb-12 shrink-0 self-end sm:-mb-16" aria-hidden>
          <RafiLogo iconOnly size={224} className="h-32 w-32 sm:h-48 sm:w-48" />
        </span>
      </div>
    </section>
  );
}
