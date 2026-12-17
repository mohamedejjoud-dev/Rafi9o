/**
 * Rafi9i — Public footer (exact port of the Space Footer,
 * rafi9i-space/client/src/App.tsx + theme.css rf-shell /
 * rf-wordmark-giant / rf-sweep-link, expressed with Tailwind
 * arbitrary values because globals.css carries no rf- classes).
 *
 * Ink band, shell grid md:12 (brand 6, link groups 3+3), logo 42
 * onDark, tagline, giant parallax wordmark, bottom bar with
 * copyright / disclaimer / explicit back-to-top only. Footer links
 * behave normally: hover only sweeps the underline, a click only
 * navigates — scrolling up is left to the back-to-top button.
 */
"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";
import RafiLogo from "@/components/ui/RafiLogo";
import { useI18n } from "@/lib/i18n";

/* rf-shell: 80rem container, 16/24/32px gutters */
const SHELL = "mx-auto w-full max-w-[80rem] px-4 sm:px-6 lg:px-8";

export default function PublicFooter() {
  const year = new Date().getFullYear();
  const { t, locale } = useI18n();
  const wordmarkRef = useRef<HTMLDivElement>(null);

  const pick = (fr: string, en: string, ar: string) =>
    locale === "ar" ? ar : locale === "en" ? en : fr;

  /* Wordmark parallax (Space useParallax 0.05): drift from viewport
     centre, rAF-throttled, transform-only, off for reduced motion */
  useEffect(() => {
    const el = wordmarkRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * -0.05;
      el.style.transform = `translate3d(0, ${Math.max(-42, Math.min(42, offset)).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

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
    <footer className="relative mt-auto overflow-hidden bg-[#111613] text-[#c3cabd] dark:bg-[#1d271e]">
      <div className={`${SHELL} relative grid gap-12 pb-2 pt-16 md:grid-cols-12`}>
        <div className="md:col-span-6">
          <Link href="/" aria-label={t("pub.a11y.homeLink")} className="inline-block cursor-pointer">
            <RafiLogo size={42} onDark reveal />
          </Link>
          <p className="mt-5 max-w-sm text-base font-medium leading-relaxed text-[#f5f6f3] dark:text-[#eef1ea]">
            {t("footer.tagline")}
          </p>
          <p className="mt-3 flex items-center gap-2 text-xs font-bold text-[#9aa693]">
            <span aria-hidden className="h-2 w-2 rounded-full bg-[#e85a17]" />
            rafi9i.co.uk
          </p>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title} className="md:col-span-3">
            <h2 className="text-sm font-extrabold text-[#f5f6f3] dark:text-[#eef1ea]">{group.title}</h2>
            <ul className="mt-5 space-y-1">
              {group.links.map((link) => (
                <li key={`${group.title}-${link.href}`}>
                  <Link
                    href={link.href}
                    className="group relative inline-block py-1.5 text-sm transition-colors duration-200 hover:text-[#f79a63] motion-reduce:transition-none"
                  >
                    {link.label}
                    {/* rf-sweep-link underline */}
                    <span
                      aria-hidden
                      className={`absolute inset-x-0 bottom-[2px] h-[1.5px] origin-left scale-x-0 bg-[#f2762e] transition-transform duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)] rtl:origin-right motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-x-100 [@media(hover:hover)_and_(pointer:fine)]:group-focus-visible:scale-x-100`}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div
        ref={wordmarkRef}
        aria-hidden
        className={`${SHELL} pointer-events-none relative will-change-transform`}
      >
        <p className="select-none font-display text-[clamp(4.5rem,17vw,15rem)] font-extrabold leading-[0.82] tracking-[-0.03em] text-[rgb(245_246_243/0.1)] dark:text-[rgb(238_241_234/0.1)] rtl:[letter-spacing:0]">
          Rafi9i
        </p>
      </div>
      <div className="relative border-t border-[rgb(245_246_243/0.2)] dark:border-[rgb(238_241_234/0.2)] py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom))]">
        <div
          className={`${SHELL} flex flex-col gap-3 text-xs leading-relaxed lg:flex-row lg:items-center lg:justify-between`}
        >
          <p>
            © {year} {t("brand.name")}. {t("footer.rights")}
          </p>
          <p className="max-w-xl">{t("footer.disclaimer")}</p>
          <button
            type="button"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "auto"
                  : "smooth",
              })
            }
            className="group/btn relative isolate order-first inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 self-start overflow-hidden rounded-full border border-[rgb(245_246_243/0.25)] dark:border-[rgb(238_241_234/0.25)] px-4 py-2 text-xs font-extrabold text-[#f5f6f3] dark:text-[#eef1ea] transition-[transform,background-color,color,border-color,opacity] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#f2762e] hover:text-[#f79a63] active:scale-[0.97] motion-reduce:transition-none lg:self-auto"
          >
            {/* rf-btn shine sweep */}
            <span
              aria-hidden
              className={`pointer-events-none absolute inset-0 z-[1] -translate-x-[130%] bg-[linear-gradient(105deg,transparent_35%,rgb(255_255_255/0.28)_50%,transparent_65%)] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] rtl:translate-x-[130%] [@media(hover:hover)_and_(pointer:fine)]:group-hover/btn:translate-x-[130%] rtl:[@media(hover:hover)_and_(pointer:fine)]:group-hover/btn:-translate-x-[130%] motion-reduce:hidden`}
            />
            <span className="relative z-[2] inline-flex items-center gap-2">
              <ArrowUp aria-hidden className="h-4 w-4" />
              {pick("Haut de page", "Back to top", "العودة إلى الأعلى")}
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
