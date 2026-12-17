/**
 * Rafi9i — Dashboard layout, mirrored from the space dashboard shell:
 * slim top bar, greeting header with the Rafi IA action, ruled text-tab
 * nav with orange trail, then the tab content. No sidebar, no demo badge.
 */
"use client";

import Link from "next/link";
import { Bot } from "lucide-react";
import { useRequireAuth } from "@/lib/auth-client";
import DashboardNav from "@/components/dashboard/DashboardNav";
import TrialChip from "@/components/dashboard/TrialChip";
import PageLoader from "@/components/shared/PageLoader";
import RafiLogo from "@/components/ui/RafiLogo";
import LanguageSwitcher from "@/components/navigation/LanguageSwitcher";
import ThemeToggle from "@/components/navigation/ThemeToggle";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { session, loading } = useRequireAuth();
  const { t } = useI18n();

  if (loading || !session) {
    return (
      <div className="min-h-screen bg-background">
        <PageLoader message={t("dash.opening")} />
      </div>
    );
  }

  const firstName = session.user.name.split(" ")[0] ?? "";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-transparent bg-background/70 backdrop-blur-xl">
        <div className="qe-shell flex h-[4.5rem] items-center justify-between gap-3">
          <Link href="/dashboard" className="qe-press shrink-0 rounded-full" aria-label="Rafi9i">
            <RafiLogo size={38} />
          </Link>
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <div className="hidden min-w-0 text-end lg:block">
              <p className="truncate text-sm font-extrabold text-foreground">{session.user.name}</p>
              <p className="truncate text-xs font-semibold text-muted-foreground">
                {session.user.email}
              </p>
            </div>
            <span className="hidden min-[480px]:inline-flex">
              <TrialChip />
            </span>
            <LanguageSwitcher compact />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className={`qe-shell ${RF.pagepad}`}>
        <div className="qe-rise flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div>
            <p className="flex items-center gap-2 text-sm font-extrabold text-orange-700 dark:text-orange-300">
              <span className="h-2 w-2 rounded-full bg-orange-500" aria-hidden />
              {t("dash.space")}
            </p>
            <h1 className={`${RF.h1} mt-3 text-foreground`}>
              {t("dsh.home.greeting", { name: firstName })}
            </h1>
          </div>
          <Link href="/agent" className={`${RF.btnStd} ${RF.btnInk}`}>
            <Bot className="h-5 w-5" aria-hidden />
            {t("nav.agent")}
          </Link>
        </div>

        <DashboardNav />

        <div className="mt-10">{children}</div>
      </main>
    </div>
  );
}
