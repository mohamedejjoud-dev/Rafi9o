/**
 * Rafi9i — Upgrade button: Premium is paid by bank transfer over WhatsApp.
 * Opens a prefilled WhatsApp chat and records a pending request that an
 * admin approves once the transfer is verified.
 * Space treatment: rf-btn-std pill, orange primary / hairline outline.
 */
"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { RF } from "@/components/design/space";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useI18n } from "@/lib/i18n";
import { whatsAppPremiumUrl } from "@/lib/premium";
import type { TrialStatus } from "@/lib/types";

export default function UpgradeButton({
  className = "",
  label,
  variant,
  onRequested,
}: {
  className?: string;
  label?: string;
  size?: "default" | "sm" | "lg";
  variant?: "default" | "outline";
  onRequested?: (status: TrialStatus) => void;
}) {
  const { toast } = useToast();
  const { t, locale } = useI18n();
  const { session } = useSession();
  const classes = `${RF.btnStd} ${variant === "outline" ? "border border-[#7d8a72] text-foreground hover:border-foreground dark:border-[#3e4a41]" : RF.btnOrange} ${className}`;

  if (!session) {
    return (
      <Link href="/auth/login" className={classes}>
        <MessageCircle className="h-5 w-5" aria-hidden />
        {label ?? t("premium.cta.login")}
      </Link>
    );
  }

  const recordRequest = () => {
    // The link itself opens WhatsApp; recording the request must not block it.
    api.premium
      .request()
      .then((status) => {
        toast({ title: t("premium.toast.title"), description: t("premium.toast.text") });
        onRequested?.(status);
      })
      .catch(() => toast({ title: t("premium.toast.error"), variant: "destructive" }));
  };

  return (
    <a
      href={whatsAppPremiumUrl(locale, session.user)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={recordRequest}
      className={classes}
    >
      <MessageCircle className="h-5 w-5" aria-hidden />
      {label ?? t("premium.cta.whatsapp")}
    </a>
  );
}
