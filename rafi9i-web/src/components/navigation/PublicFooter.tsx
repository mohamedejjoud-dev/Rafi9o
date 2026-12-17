/**
 * Rafi9i — Public footer
 */
"use client";

import Link from "next/link";
import RafiLogo from "@/components/ui/RafiLogo";
import { useI18n } from "@/lib/i18n";
import { ArrowUp } from "lucide-react";

export default function PublicFooter() {
  const year = new Date().getFullYear();
  const { t, locale } = useI18n();

  const groups = [
    {
      title: t("footer.product"),
      links: [
        { href: "/orientation", label: t("nav.orientation") },
        { href: "/soft-skills", label: t("nav.softSkills") },
        { href: "/resources", label: t("nav.resources") },
        { href: "/pricing", label: t("nav.pricing") },
        { href: "/agent", label: t("nav.agent") },
        { href: "/auth/register", label: t("footer.account") },
      ],
    },
    {
      title: t("footer.info"),
      links: [
        { href: "/legal/privacy", label: t("footer.privacy") },
        { href: "/legal/terms", label: t("footer.terms") },
        { href: "/about", label: t("nav.about") },
      ],
    },
  ];

  return (
    <footer className="relative mt-auto overflow-hidden bg-[#141a15] text-stone-200 dark:bg-[#0a0f0b]">
      <div className="qe-shell relative z-10 grid gap-10 py-16 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex" aria-label={t("pub.a11y.homeLink")}>
            <RafiLogo size={36} onDark />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-300">
            {t("footer.tagline")}
          </p>
          <p className="mt-4 text-xs text-stone-300">rafi9i.co.uk</p>
        </div>

        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-sm font-bold text-white">{group.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {group.links.map((link) => (
                <li key={`${group.title}-${link.href}`}>
                  <Link
                    href={link.href}
                    className="text-sm text-stone-300 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-orange-500"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-stone-800 py-6">
        <div className="qe-shell relative z-10 flex flex-col gap-3 text-xs leading-relaxed text-stone-300 lg:flex-row lg:items-center lg:justify-between">
          <p>© {year} {t("brand.name")}. {t("footer.rights")}</p>
          <p className="max-w-xl">{t("footer.disclaimer")}</p>
        </div>
      </div>
      <div className="qe-shell relative z-10 pb-10">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
          className="qe-press inline-flex min-h-11 items-center gap-2 rounded-full border border-stone-700 px-5 py-2.5 text-sm font-bold text-stone-100 hover:border-orange-500 hover:text-orange-300"
        >
          <ArrowUp className="h-4 w-4" aria-hidden />
          {locale === "ar" ? "العودة إلى الأعلى" : locale === "en" ? "Back to top" : "Haut de page"}
        </button>
      </div>
      <div aria-hidden className="pointer-events-none select-none overflow-hidden leading-none">
        <span className="block translate-y-[18%] text-center font-display text-[22vw] font-black tracking-tight text-white/[0.07]">
          Rafi9i
        </span>
      </div>
    </footer>
  );
}
