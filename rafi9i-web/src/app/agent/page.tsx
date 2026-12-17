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
import PublicShell from "@/components/navigation/PublicShell";
import RafiAgentChat from "@/components/agent/RafiAgentChat";
import { RF } from "@/components/design/space";
import { focusCls, shineCls } from "@/components/auth/auth-ui";
import { useI18n } from "@/lib/i18n";
import { usePremium } from "@/lib/premium";
import type { StudentProfile } from "@/lib/rafi-agent";

export default function AgentPage() {
  const { t } = useI18n();
  const { isPremium, loading: premiumLoading } = usePremium();
  const [profile, setProfile] = useState<StudentProfile>({});

  return (
    <PublicShell>
        <RafiAgentChat
          profile={profile}
          onProfileChange={setProfile}
          banner={
            !premiumLoading && !isPremium ? (
              <div
                role="note"
                className="relative mt-6 flex flex-col items-start gap-3 rounded-[1.25rem] border border-orange-200 bg-orange-100 px-5 py-4 sm:flex-row sm:items-center dark:border-orange-800/70 dark:bg-orange-950/60"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500 text-[#0b0f0d] dark:text-[#0e130f]">
                  <Lock className="h-5 w-5" aria-hidden />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-extrabold text-[#111613] dark:text-[#eef1ea]">{t("ai.locked.title")}</p>
                  <p className="text-sm text-[#414c3d] dark:text-[#c9d2c0]">{t("ai.locked.banner")}</p>
                </div>
                <Link
                  href="/trial"
                  className={`${RF.btnStd} ${shineCls} ${focusCls} shrink-0 bg-orange-500 text-[#0b0f0d] hover:bg-orange-400 dark:text-[#0e130f]`}
                >
                  <span className="relative z-[2] inline-flex items-center justify-center gap-2">
                    <Crown className="h-4 w-4" aria-hidden />
                    {t("ai.locked.cta")}
                  </span>
                </Link>
              </div>
            ) : undefined
          }
        />
    </PublicShell>
  );
}
