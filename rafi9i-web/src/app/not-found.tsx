/**
 * Rafi9i — 404. No space equivalent (the space is a single-page app):
 * aligned to the space focus pattern (mark, orange-dot eyebrow, rf-h2,
 * ink primary + quiet text action) inside the global PublicShell.
 * Client component so the copy follows the UI locale.
 */
"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PublicShell from "@/components/navigation/PublicShell";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useI18n();

  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-16 text-center sm:px-6">
        <Image
          src="/images/rafi9i-mark.png"
          alt=""
          width={112}
          height={112}
          className="rf-float mx-auto h-28 w-28 object-contain"
        />
        <p className="mt-6 flex items-center justify-center gap-2 text-sm font-extrabold text-orange-700 dark:text-orange-300">
          <span className="h-2 w-2 rounded-full bg-orange-500" aria-hidden />
          {t("pub.notFound.badge")}
        </p>
        <h1 className={`${RF.h2} mt-3 text-foreground`}>{t("pub.notFound.title")}</h1>
        <p className={`${RF.lead} mx-auto mt-4 max-w-md text-muted-foreground`}>
          {t("pub.notFound.body")}
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
          <Link href="/" className={`${RF.btnStd} ${RF.btnInk} w-full sm:w-auto`}>
            {t("pub.common.backHome")}
          </Link>
          <Link
            href="/orientation"
            className="group inline-flex items-center gap-2 py-2 text-sm font-extrabold text-foreground transition-colors duration-200 hover:text-orange-700 dark:hover:text-orange-300"
          >
            <span className="border-b-2 border-orange-500 pb-0.5">
              {t("pub.notFound.explore")}
            </span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
              aria-hidden
            />
          </Link>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          {t("pub.notFound.hasAccount")}{" "}
          <Link
            href="/auth/login"
            className="font-extrabold text-orange-700 underline decoration-orange-500 decoration-2 underline-offset-4 hover:text-orange-600 dark:text-orange-300"
          >
            {t("pub.notFound.login")}
          </Link>
        </p>
      </div>
    </PublicShell>
  );
}
