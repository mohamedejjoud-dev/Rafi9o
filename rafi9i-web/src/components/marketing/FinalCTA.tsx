/**
 * Rafi9i — FinalCTA (space CtaBlock)
 * Ink rf-panel on the stack sheet: rf-h1 with orange accent, orange
 * pill, "100% gratuit" badge under it, fox anchored to the panel's
 * bottom edge (-mb-14 sm:-mb-20 lg:-mb-24, h-36/60/72).
 * Used on Home (own section + shell) and Pricing (embedded in the
 * page shell, mt-16 handled by the parent) — same panel both times.
 */
"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageContainer from "@/components/shared/PageContainer";
import RafiLogo from "@/components/ui/RafiLogo";
import { RF } from "@/components/design/space";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import { useSession } from "@/lib/auth-client";
import { useI18n } from "@/lib/i18n";

export default function FinalCTA({ embedded = false }: { embedded?: boolean }) {
  const { t } = useI18n();
  const { session } = useSession();

  const panel = (
    <div className="qe-stack relative rounded-[1.25rem]">
      <div className={`${RF.panel} ${RF.panelBg} relative overflow-hidden`}>
        <div className="relative flex items-end gap-4 sm:gap-8">
          <div className="min-w-0 flex-1">
            <h2 id="cta-finale-titre" className={`${RF.h1} ${RF.onPanelHeading} max-w-2xl`}>
              {t("cta.title")} <span className="text-orange-400">{t("cta.titleAccent")}</span>.
            </h2>
            <Link
              href={session ? "/assessment/basic" : PRODUCT_ROUTES.register}
              className={`${RF.btnStd} ${RF.btnOrange} hrp-btn mt-10 w-full sm:w-auto`}
            >
              {t("cta.button")}
              <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
            </Link>
            <p className={`mt-4 text-sm font-semibold ${RF.onPanelMuted}`}>{t("cta.badge")}</p>
          </div>
          <span
            className="pointer-events-none -mb-14 shrink-0 self-end sm:-mb-20 lg:-mb-24"
            aria-hidden
          >
            <RafiLogo
              iconOnly
              size={288}
              className="h-36 w-36 opacity-95 sm:h-60 sm:w-60 lg:h-72 lg:w-72"
            />
          </span>
        </div>
      </div>
    </div>
  );

  if (embedded) return panel;

  return (
    <section aria-labelledby="cta-finale-titre" className="pb-20 sm:pb-24">
      <PageContainer>{panel}</PageContainer>
    </section>
  );
}
