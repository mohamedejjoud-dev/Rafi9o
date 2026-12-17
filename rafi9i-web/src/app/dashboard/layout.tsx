/**
 * Rafi9i — Dashboard layout, mirrored from the space dashboard shell:
 * the global Index navigation + footer + Rafi FAB (PublicShell, as in
 * the space root), greeting header with plan status and the Rafi IA
 * action, ruled text-tab nav with orange trail, then the tab content.
 * Each tab owns its top spacing, like the space tabs (home/roadmap/
 * progress/settings mt-10, orientation/soft/saved rows start at once).
 */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bot } from "lucide-react";
import { useRequireAuth } from "@/lib/auth-client";
import DashboardNav from "@/components/dashboard/DashboardNav";
import TrialChip from "@/components/dashboard/TrialChip";
import PageLoader from "@/components/shared/PageLoader";
import PublicShell from "@/components/navigation/PublicShell";
import { RF } from "@/components/design/space";
import { api } from "@/lib/api";
import { isPremiumAccess } from "@/lib/access";
import { useI18n } from "@/lib/i18n";
import type { TrialStatus } from "@/lib/types";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { session, loading } = useRequireAuth();
  const { t } = useI18n();
  const [trial, setTrial] = useState<TrialStatus | null>(null);

  useEffect(() => {
    if (!session) return;
    let alive = true;
    api.trial
      .status()
      .then((status) => alive && setTrial(status))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [session]);

  if (loading || !session) {
    return (
      <PublicShell>
        <div className={`qe-shell ${RF.pagepad}`}>
          <PageLoader message={t("dash.opening")} />
        </div>
      </PublicShell>
    );
  }

  const firstName = session.user.name.split(" ")[0] ?? "";

  return (
    <PublicShell>
      <div className={`qe-shell ${RF.pagepad}`}>
        <div className="qe-rise flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <p className="flex items-center gap-2 text-sm font-extrabold text-orange-700 dark:text-orange-300">
              <span className="h-2 w-2 rounded-full bg-orange-500" aria-hidden />
              {t("dash.space")}
              {trial && (
                <>
                  {" · "}
                  {isPremiumAccess(trial) ? t("dsh.premium") : t("dsh.free")}
                </>
              )}
            </p>
            <h1 className={`${RF.h1} mt-3 text-foreground`}>
              {t("dsh.home.greeting", { name: firstName })}
            </h1>
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <Link href="/agent" className={`${RF.btnStd} ${RF.btnInk}`}>
              <Bot className="h-5 w-5" aria-hidden />
              {t("nav.agent")}
            </Link>
            <TrialChip trial={trial} />
          </div>
        </div>

        <DashboardNav />

        {children}
      </div>
    </PublicShell>
  );
}
