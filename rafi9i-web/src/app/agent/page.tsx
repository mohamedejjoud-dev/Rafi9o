/**
 * Rafi9i — /agent — Rafi AI Agent Page
 * Space parity: the chat stage (header, messages, composer) lives in
 * RafiAgentChat; this page only adds the shell and the real-plan
 * premium notice, which has no space equivalent.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { Crown, Lock } from "lucide-react";
import PublicNavbar from "@/components/navigation/PublicNavbar";
import PublicFooter from "@/components/navigation/PublicFooter";
import RafiAgentChat from "@/components/agent/RafiAgentChat";
import { useI18n } from "@/lib/i18n";
import { usePremium } from "@/lib/premium";
import type { StudentProfile } from "@/lib/rafi-agent";

export default function AgentPage() {
  const { t, dir } = useI18n();
  const { isPremium, loading: premiumLoading } = usePremium();
  const [profile, setProfile] = useState<StudentProfile>({});

  return (
    <>
      <PublicNavbar />
      <main className="min-h-screen bg-background" dir={dir}>
        <RafiAgentChat
          profile={profile}
          onProfileChange={setProfile}
          banner={
            !premiumLoading && !isPremium ? (
              <div
                role="note"
                className="relative mt-6 flex flex-col items-start gap-3 rounded-[1.25rem] border border-orange-200 bg-orange-100 px-5 py-4 sm:flex-row sm:items-center dark:border-orange-800/70 dark:bg-orange-950/60"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500 text-[#111613]">
                  <Lock className="h-5 w-5" aria-hidden />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-bold text-foreground">{t("ai.locked.title")}</p>
                  <p className="text-sm text-muted-foreground">{t("ai.locked.banner")}</p>
                </div>
                <Link
                  href="/trial"
                  className="qe-press inline-flex min-h-11 items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-extrabold text-[#111613] transition-colors hover:bg-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                >
                  <Crown className="h-4 w-4" aria-hidden />
                  {t("ai.locked.cta")}
                </Link>
              </div>
            ) : undefined
          }
        />
      </main>
      <PublicFooter />
    </>
  );
}
