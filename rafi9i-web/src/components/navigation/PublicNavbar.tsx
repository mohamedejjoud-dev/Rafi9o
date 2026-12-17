/**
 * Rafi9i — "The Index" navigation (ported from the accepted space design).
 * Minimal bar (logo, account, Menu) morphing into an inset pill on scroll
 * with a reading-progress trail; Menu drops a full-screen layered index
 * (orange sheet trailing the main sheet), destinations 01–06 in huge type,
 * language + Clair/Sombre theme control in the rail, logo-cover chapter
 * wipe on navigation. Keyboard/Esc/focus managed, RTL mirrored,
 * reduced-motion instant.
 */
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";
import { getSession, onSessionChange } from "@/lib/api";
import { PRODUCT_ROUTES, PUBLIC_NAV } from "@/lib/navigation";
import RafiLogo from "@/components/ui/RafiLogo";
import { useI18n, LOCALES, type Locale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

export default function PublicNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, locale, setLocale, dir } = useI18n();
  const { theme, setTheme } = useTheme();
  const [loggedIn, setLoggedIn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [wipe, setWipe] = useState<{ label: string; phase: "in" | "out" } | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const reduced = useRef(false);

  useEffect(() => {
    setLoggedIn(Boolean(getSession()));
    setMounted(true);
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return onSessionChange(() => setLoggedIn(Boolean(getSession())));
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const close = useCallback(() => {
    setOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          "a[href],button:not([disabled])"
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const navigate = (href: string, label: string) => {
    setOpen(false);
    if (reduced.current || href === pathname) {
      router.push(href);
      return;
    }
    setWipe({ label, phase: "in" });
    window.setTimeout(() => {
      router.push(href);
      setWipe({ label, phase: "out" });
      window.setTimeout(() => setWipe(null), 400);
    }, 400);
  };

  const accountHref = mounted && loggedIn ? PRODUCT_ROUTES.dashboard : PRODUCT_ROUTES.login;
  const accountLabel = mounted && loggedIn ? t("nav.dashboard") : t("nav.login");
  const menuLabel = dir === "rtl" ? "القائمة" : "Menu";
  const closeLabel = locale === "ar" ? "إغلاق" : locale === "en" ? "Close" : "Fermer";
  const themeLabel = locale === "ar" ? "المظهر" : locale === "en" ? "Theme" : "Thème";

  return (
    <>
      <header className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? "px-3 pt-3 sm:px-5" : ""}`}>
        <nav
          aria-label={t("pub.a11y.mainNav")}
          className={`relative mx-auto flex h-16 w-full items-center justify-between gap-3 overflow-hidden px-4 transition-all duration-300 sm:px-6 ${
            scrolled
              ? "max-w-5xl rounded-full border border-[var(--qe-hairline)] bg-background/90 shadow-lg shadow-black/5 backdrop-blur-md"
              : "max-w-[80rem] border-b border-[var(--qe-hairline)] bg-background/90 backdrop-blur-md lg:px-8"
          }`}
        >
          <Link
            href="/"
            className="qe-press flex shrink-0 items-center rounded-full"
            aria-label={t("pub.a11y.homeLink")}
            onClick={(e) => {
              e.preventDefault();
              navigate("/", t("nav.home"));
            }}
          >
            <RafiLogo size={scrolled ? 30 : 36} className="text-foreground transition-all duration-300" />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href={accountHref}
              className="qe-press rounded-full px-3 py-2 text-sm font-semibold text-foreground hover:text-orange-700 dark:hover:text-orange-300"
            >
              {accountLabel}
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-haspopup="dialog"
              aria-label={t("nav.menu")}
              className="qe-press inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-bold text-background hover:bg-orange-500 hover:text-stone-950"
            >
              {menuLabel}
              <Menu className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <span
            aria-hidden
            className="absolute bottom-0 start-0 h-0.5 bg-orange-500 transition-[width] duration-150"
            style={{ width: `${progress * 100}%` }}
          />
        </nav>
      </header>

      {open && (
        <div ref={drawerRef} role="dialog" aria-modal="true" aria-label={t("nav.menu")} className="fixed inset-0 z-50 overflow-y-auto">
          <div aria-hidden className="qe-index-sheet-trail absolute inset-0 bg-orange-500" />
          <div className="qe-index-sheet relative flex min-h-full flex-col bg-background text-foreground">
            <div className="qe-shell flex h-16 items-center justify-between">
              <RafiLogo size={36} className="text-foreground" />
              <button
                type="button"
                onClick={close}
                className="qe-press inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--qe-hairline)] px-5 py-2.5 text-sm font-bold hover:border-orange-500"
              >
                {closeLabel}
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <div className="qe-shell grid flex-1 gap-10 pb-16 pt-6 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
              <nav aria-label={t("nav.menu")}>
                <ol>
                  {PUBLIC_NAV.map((link, i) => (
                    <li key={link.href} className="border-b border-[var(--qe-hairline)]">
                      <a
                        href={link.href}
                        aria-current={pathname === link.href ? "page" : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(link.href, t(link.labelKey));
                        }}
                        className="qe-index-link flex items-baseline gap-4 py-4 sm:gap-6 sm:py-5"
                        style={{ animationDelay: `${i * 60}ms` }}
                      >
                        <span className="qe-numeral text-sm text-orange-600 dark:text-orange-400">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="qe-index-label font-display text-4xl font-extrabold tracking-tight sm:text-6xl">
                          {t(link.labelKey)}
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="flex flex-col gap-6 lg:pt-4">
                {mounted && loggedIn ? (
                  <a
                    href={PRODUCT_ROUTES.dashboard}
                    onClick={(e) => { e.preventDefault(); navigate(PRODUCT_ROUTES.dashboard, t("nav.dashboard")); }}
                    className="qe-press inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-3 font-bold text-stone-950 hover:bg-orange-400"
                  >
                    {t("nav.dashboard")}
                    <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
                  </a>
                ) : (
                  <>
                    <a
                      href={PRODUCT_ROUTES.register}
                      onClick={(e) => { e.preventDefault(); navigate(PRODUCT_ROUTES.register, t("nav.start")); }}
                      className="qe-press inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-3 text-center font-bold text-stone-950 hover:bg-orange-400"
                    >
                      {t("nav.start")}
                      <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
                    </a>
                    <a
                      href={PRODUCT_ROUTES.login}
                      onClick={(e) => { e.preventDefault(); navigate(PRODUCT_ROUTES.login, t("nav.login")); }}
                      className="qe-press inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--qe-hairline)] px-6 py-3 font-bold hover:border-orange-500"
                    >
                      {t("nav.login")}
                    </a>
                  </>
                )}
                <div className="space-y-5 border-t border-[var(--qe-hairline)] pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <span className="text-sm font-semibold text-muted-foreground">{t("lang.choose")}</span>
                    <div role="radiogroup" aria-label={t("lang.choose")} className="flex items-center rounded-full border border-[var(--qe-hairline)] p-1">
                      {LOCALES.map((loc) => (
                        <button
                          key={loc.code}
                          type="button"
                          role="radio"
                          aria-checked={loc.code === locale}
                          onClick={() => setLocale(loc.code as Locale)}
                          className={`qe-press min-h-11 rounded-full px-4 py-2 text-sm font-bold ${loc.code === locale ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
                        >
                          {loc.code === "ar" ? "عربي" : loc.code.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <span className="text-sm font-semibold text-muted-foreground">{themeLabel}</span>
                    <div role="radiogroup" aria-label={themeLabel} className="flex items-center rounded-full border border-[var(--qe-hairline)] p-1">
                      <button
                        type="button" role="radio" aria-checked={theme === "light"} onClick={() => setTheme("light")}
                        className={`qe-press inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold ${theme === "light" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
                      >
                        <Sun className="h-4 w-4" aria-hidden />
                        {locale === "ar" ? "فاتح" : locale === "en" ? "Light" : "Clair"}
                      </button>
                      <button
                        type="button" role="radio" aria-checked={theme === "dark"} onClick={() => setTheme("dark")}
                        className={`qe-press inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold ${theme === "dark" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}
                      >
                        <Moon className="h-4 w-4" aria-hidden />
                        {locale === "ar" ? "داكن" : locale === "en" ? "Dark" : "Sombre"}
                      </button>
                    </div>
                  </div>
                  <p className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-orange-500" />
                    {t("footer.tagline")}
                  </p>
                  <RafiLogo iconOnly size={88} className="qe-mood-happy" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {wipe && (
        <div
          aria-hidden
          className={`fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-foreground text-background ${wipe.phase === "in" ? "qe-wipe-in" : "qe-wipe-out"}`}
        >
          <span className="qe-ring-sweep flex h-28 w-28 items-center justify-center rounded-full border-2 border-orange-500">
            <RafiLogo iconOnly size={72} />
          </span>
          <span className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">{wipe.label}</span>
        </div>
      )}
    </>
  );
}
