"use client";

/**
 * Rafi9i — Mobile navigation: the Space "Index" drawer as a
 * standalone trigger + full-screen sheet (PublicNavbar carries the
 * same drawer in the public shell; this stays for surfaces that
 * need the menu without the top bar). Layered orange sheet,
 * destinations 01-06, account CTA, Langue + Theme segmented
 * controls, theme-adaptive (porcelain light / ink dark), mascot,
 * Esc/focus managed, RTL mirrored.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Moon, Sun } from "lucide-react";
import { PRODUCT_ROUTES, PUBLIC_NAV } from "@/lib/navigation";
import RafiLogo from "@/components/ui/RafiLogo";
import { useI18n, LOCALES, type Locale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

const SHELL = "mx-auto w-full max-w-[80rem] px-4 sm:px-6 lg:px-8";
const BTN =
  "group/btn relative isolate overflow-hidden transition-[transform,background-color,color,border-color,opacity] duration-[140ms,180ms,180ms,180ms,180ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none";
const BTN_STD =
  "min-h-14 px-5 text-[0.9375rem] font-extrabold leading-[1.2] sm:px-7";

function Glyph({ open }: { open: boolean }) {
  const bar =
    "absolute inset-x-0 h-[2px] rounded-[2px] bg-current transition-[transform,top,bottom] duration-[260ms] ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none";
  return (
    <span aria-hidden className="relative h-[0.7rem] w-[1.05rem] flex-none">
      <span className={`${bar} ${open ? "top-[calc(50%-1px)] rotate-45" : "top-0"}`} />
      <span className={`${bar} ${open ? "bottom-[calc(50%-1px)] -rotate-45" : "bottom-0"}`} />
    </span>
  );
}

export default function MobileNavigation({ loggedIn }: { loggedIn: boolean }) {
  const pathname = usePathname();
  const { t, locale, setLocale } = useI18n();
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  const pick = (fr: string, en: string, ar: string) =>
    locale === "ar" ? ar : locale === "en" ? en : fr;

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const raf = requestAnimationFrame(() =>
      closeRef.current?.focus({ preventScroll: true }),
    );
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf);
    };
  }, [open]);

  useEffect(() => {
    if (wasOpenRef.current && !open) triggerRef.current?.focus({ preventScroll: true });
    wasOpenRef.current = open;
  }, [open]);

  const itemStyle = (delay: number): CSSProperties => ({
    opacity: open ? 1 : 0,
    transform: open ? "translateY(0)" : "translateY(18px)",
    transition:
      "opacity .3s cubic-bezier(0.23,1,0.32,1), transform .34s cubic-bezier(0.23,1,0.32,1)",
    transitionDelay: open ? `${0.05 + delay}s` : "0s",
  });

  const segmentedBtn = (active: boolean) =>
    `min-h-11 px-4 py-2.5 text-sm font-extrabold transition-colors duration-200 motion-reduce:transition-none ${
      active
        ? "bg-[var(--dr-text)] text-[var(--dr-bg)]"
        : "text-[var(--dr-dim)] hover:text-[var(--dr-accent-text)]"
    }`;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t("nav.menu")}
        onClick={() => setOpen(true)}
        className={`${BTN} inline-flex items-center gap-3 rounded-full bg-[#111613] py-2.5 ps-5 pe-5 text-sm font-extrabold text-[#f5f6f3] hover:bg-[#b8430a] dark:bg-[#eef1ea] dark:text-[#0e130f] dark:hover:bg-[#e85a17] dark:hover:text-[#0e130f]`}
      >
        {pick("Menu", "Menu", "القائمة")}
        <Glyph open={open} />
      </button>

      <div
        aria-hidden
        data-open={open}
        className="pointer-events-none fixed inset-0 z-[59] bg-[#e85a17] will-change-transform dark:bg-[#f2762e]"
        style={{
          transform: open ? "translateY(0)" : "translateY(-102%)",
          visibility: open ? "visible" : "hidden",
          transition: open
            ? "transform .4s cubic-bezier(0.32,0.72,0,1) .07s, visibility 0s"
            : "transform .4s cubic-bezier(0.32,0.72,0,1) .07s, visibility 0s linear .47s",
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("pub.a11y.mainNav")}
        aria-hidden={!open}
        data-open={open}
        className="fixed inset-0 z-[60] overflow-y-auto bg-[var(--dr-bg)] text-[var(--dr-text)] will-change-transform [--dr-accent-text:#b8430a] [--dr-bg:#f5f6f3] [--dr-dim:#414c3d] [--dr-faint:#5b6654] [--dr-line-strong:rgb(17_22_19/0.34)] [--dr-line:rgb(17_22_19/0.16)] [--dr-text:#111613] dark:[--dr-accent-text:#f79a63] dark:[--dr-bg:#111613] dark:[--dr-dim:#c3cabd] dark:[--dr-faint:#9aa693] dark:[--dr-line-strong:rgb(245_246_243/0.34)] dark:[--dr-line:rgb(245_246_243/0.18)] dark:[--dr-text:#f5f6f3]"
        style={{
          transform: open ? "translateY(0)" : "translateY(-102%)",
          visibility: open ? "visible" : "hidden",
          transition: open
            ? "transform .38s cubic-bezier(0.32,0.72,0,1), visibility 0s, background-color .35s ease, color .35s ease"
            : "transform .36s cubic-bezier(0.32,0.72,0,1), visibility 0s linear .36s, background-color .35s ease, color .35s ease",
        }}
      >
        <div className={`${SHELL} flex min-h-full flex-col pb-10 pt-[env(safe-area-inset-top)]`}>
          <div className="flex h-[4.5rem] shrink-0 items-center justify-between">
            <Link
              href="/"
              tabIndex={open ? 0 : -1}
              aria-label={t("pub.a11y.homeLink")}
              onClick={() => setOpen(false)}
              className="rounded-xl"
            >
              <RafiLogo key={String(open)} size={38} reveal={open} />
            </Link>
            <button
              ref={closeRef}
              type="button"
              tabIndex={open ? 0 : -1}
              aria-label={pick("Fermer le menu", "Close menu", "إغلاق القائمة")}
              onClick={() => setOpen(false)}
              className={`${BTN} inline-flex items-center gap-3 rounded-full border border-[var(--dr-line-strong)] py-2.5 ps-5 pe-5 text-sm font-extrabold text-[var(--dr-text)] hover:border-[#e85a17] hover:text-[var(--dr-accent-text)]`}
            >
              {pick("Fermer", "Close", "إغلاق")}
              <Glyph open />
            </button>
          </div>

          <div className="grid flex-1 items-start gap-12 pt-8 sm:pt-12 lg:grid-cols-12">
            <nav aria-label={t("pub.a11y.mainNav")} className="lg:col-span-7">
              <ul>
                {PUBLIC_NAV.map((link, i) => {
                  const current = pathname === link.href;
                  return (
                    <li
                      key={link.href}
                      style={itemStyle(i * 0.035)}
                      className="border-b border-[var(--dr-line)]"
                    >
                      <Link
                        href={link.href}
                        tabIndex={open ? 0 : -1}
                        aria-current={current ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className="group relative isolate flex w-full items-baseline gap-5 py-4 text-start transition-[padding,color,opacity] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:opacity-75 motion-reduce:transition-none sm:py-5 [@media(hover:hover)_and_(pointer:fine)]:hover:ps-[0.85rem]"
                      >
                        <span
                          aria-hidden
                          className="absolute inset-y-[6px] -inset-x-[14px] -z-[1] origin-left scale-x-0 rounded-[0.9rem] bg-[rgb(232_90_23/0.14)] transition-transform duration-[320ms] ease-[cubic-bezier(0.23,1,0.32,1)] rtl:origin-right motion-reduce:transition-none dark:bg-[rgb(242_118_46/0.14)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-x-100 [@media(hover:hover)_and_(pointer:fine)]:group-focus-visible:scale-x-100"
                        />
                        <span
                          aria-hidden
                          className="w-8 shrink-0 font-display text-sm font-extrabold tabular-nums text-[var(--dr-accent-text)]"
                        >
                          0{i + 1}
                        </span>
                        <span
                          className={`font-display text-[clamp(2.35rem,4.6vw,3.65rem)] font-extrabold leading-[1.02] tracking-[-0.022em] rtl:leading-[1.18] rtl:[letter-spacing:0] ${
                            current
                              ? "text-[var(--dr-accent-text)]"
                              : "text-[var(--dr-text)] group-hover:text-[var(--dr-accent-text)]"
                          }`}
                        >
                          {t(link.labelKey)}
                        </span>
                        {current ? (
                          <span aria-hidden className="h-2.5 w-2.5 shrink-0 self-center bg-[#e85a17]" />
                        ) : (
                          <ArrowUpRight
                            aria-hidden
                            className="h-7 w-7 shrink-0 self-center text-[var(--dr-accent-text)] transition-[opacity,transform] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] rtl:-scale-x-100 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:translate-x-[-4px] [@media(hover:hover)_and_(pointer:fine)]:translate-y-[4px] [@media(hover:hover)_and_(pointer:fine)]:opacity-0 rtl:[@media(hover:hover)_and_(pointer:fine)]:translate-x-[4px] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-y-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <aside style={itemStyle(0.18)} className="lg:col-span-4 lg:col-start-9 lg:pt-5">
              {loggedIn ? (
                <Link
                  href={PRODUCT_ROUTES.dashboard}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className={`${BTN} ${BTN_STD} inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#e85a17] text-[#0b0f0d] hover:bg-[#f2762e] dark:text-[#0e130f]`}
                >
                  {t("nav.dashboard")}
                  <ArrowRight aria-hidden className="h-5 w-5 rtl:rotate-180" />
                </Link>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link
                    href={PRODUCT_ROUTES.register}
                    tabIndex={open ? 0 : -1}
                    onClick={() => setOpen(false)}
                    className={`${BTN} ${BTN_STD} inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#e85a17] text-[#0b0f0d] hover:bg-[#f2762e] dark:text-[#0e130f]`}
                  >
                    {t("hero.cta.free")}
                    <ArrowRight aria-hidden className="h-5 w-5 rtl:rotate-180" />
                  </Link>
                  <Link
                    href={PRODUCT_ROUTES.login}
                    tabIndex={open ? 0 : -1}
                    onClick={() => setOpen(false)}
                    className={`${BTN} ${BTN_STD} inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--dr-line-strong)] text-[var(--dr-text)] hover:border-[#e85a17] hover:text-[var(--dr-accent-text)]`}
                  >
                    {t("nav.login")}
                  </Link>
                </div>
              )}

              <div className="mt-10 space-y-6 border-t border-[var(--dr-line)] pt-8">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                  <span className="text-sm font-bold text-[var(--dr-dim)]">{t("lang.choose")}</span>
                  <div
                    role="group"
                    aria-label={t("lang.choose")}
                    className="flex overflow-hidden rounded-full border border-[var(--dr-line-strong)]"
                  >
                    {LOCALES.map((loc) => (
                      <button
                        key={loc.code}
                        type="button"
                        tabIndex={open ? 0 : -1}
                        aria-pressed={locale === loc.code}
                        onClick={() => setLocale(loc.code as Locale)}
                        className={segmentedBtn(locale === loc.code)}
                      >
                        {loc.code.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                  <span className="text-sm font-bold text-[var(--dr-dim)]">
                    {pick("Thème", "Theme", "المظهر")}
                  </span>
                  <div
                    role="group"
                    aria-label={pick("Thème", "Theme", "المظهر")}
                    className="flex overflow-hidden rounded-full border border-[var(--dr-line-strong)]"
                  >
                    {(
                      [
                        {
                          value: "light" as const,
                          Icon: Sun,
                          label: pick("Clair", "Light", "فاتح"),
                          aria: t("theme.light"),
                        },
                        {
                          value: "dark" as const,
                          Icon: Moon,
                          label: pick("Sombre", "Dark", "داكن"),
                          aria: t("theme.dark"),
                        },
                      ]
                    ).map(({ value, Icon, label, aria }) => (
                      <button
                        key={value}
                        type="button"
                        tabIndex={open ? 0 : -1}
                        aria-pressed={theme === value}
                        aria-label={aria}
                        onClick={() => setTheme(value)}
                        className={`inline-flex items-center gap-2 ${segmentedBtn(theme === value)}`}
                      >
                        <Icon aria-hidden className="h-4 w-4 shrink-0" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="flex items-center gap-2 text-xs font-bold text-[var(--dr-faint)]">
                  <span aria-hidden className="h-2 w-2 rounded-full bg-[#e85a17]" />
                  {t("footer.tagline")}
                </p>
              </div>

              <span key={String(open)} className="mt-10 hidden lg:block">
                <RafiLogo iconOnly size={112} mood={open ? "happy" : "idle"} />
              </span>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
