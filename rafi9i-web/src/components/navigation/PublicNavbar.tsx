/**
 * Rafi9i — "The Index" navigation (exact port of the Space design,
 * rafi9i-space/client/src/App.tsx Navigation + theme.css rf-topbar /
 * rf-drawer / rf-shell / rf-h1, expressed with Tailwind arbitrary
 * values because globals.css carries no rf- classes).
 *
 * Minimal sticky bar (logo 38, account text link hidden <480px, ink
 * Menu pill with morphing glyph) that condenses into an inset pill on
 * scroll with a reading-progress trail; Menu drops a full-screen
 * layered index (orange sheet trailing the main sheet), destinations
 * 01–06 in rf-h1 type, account CTA + Langue FR/EN/AR + Thème
 * Clair/Sombre segmented controls in the rail, theme-adaptive drawer
 * (porcelain in light, ink in dark), mascot, Esc/focus managed,
 * chapter-card wipe on navigation, RTL mirrored, reduced-motion
 * instant. Next routing / session / i18n / theme setters preserved.
 */
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ArrowRight, ArrowUpRight, Moon, Sun } from "lucide-react";
import { getSession, onSessionChange } from "@/lib/api";
import { PRODUCT_ROUTES, PUBLIC_NAV } from "@/lib/navigation";
import RafiLogo from "@/components/ui/RafiLogo";
import { useI18n, LOCALES, type Locale } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

/* rf-shell: 80rem container, 16/24/32px gutters */
const SHELL = "mx-auto w-full max-w-[80rem] px-4 sm:px-6 lg:px-8";
/* rf-press */
const PRESS =
  "transition-[transform,border-color,background-color,color] duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] motion-reduce:transition-none";
/* rf-btn (shine sweep added as a span, children sit at z-[2]) */
const BTN =
  "group/btn relative isolate overflow-hidden transition-[transform,background-color,color,border-color,opacity] duration-[140ms,180ms,180ms,180ms,180ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none";
/* rf-btn-std */
const BTN_STD =
  "min-h-14 px-5 text-[0.9375rem] font-extrabold leading-[1.2] sm:px-7";

function BtnShine() {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-[1] -translate-x-[130%] bg-[linear-gradient(105deg,transparent_35%,rgb(255_255_255/0.28)_50%,transparent_65%)] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] rtl:translate-x-[130%] [@media(hover:hover)_and_(pointer:fine)]:group-hover/btn:translate-x-[130%] rtl:[@media(hover:hover)_and_(pointer:fine)]:group-hover/btn:-translate-x-[130%] motion-reduce:hidden`}
    />
  );
}

function BtnInner({ children, gap = "gap-2" }: { children: ReactNode; gap?: string }) {
  return (
    <span className={`relative z-[2] inline-flex items-center justify-center ${gap}`}>
      {children}
    </span>
  );
}

/** Space theme cross-fade: .qe-theming on <html> for ~350ms. */
function withThemeFade(apply: () => void) {
  const root = document.documentElement;
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("qe-theming");
    window.setTimeout(() => root.classList.remove("qe-theming"), 360);
  }
  apply();
}

/* rf-glyph: two rules that morph into an × */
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

type WipePhase = "cover" | "hold" | "reveal";

export default function PublicNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, locale, setLocale } = useI18n();
  const { theme, setTheme } = useTheme();
  const [loggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [wipe, setWipe] = useState<{ label: string; phase: WipePhase; entered: boolean } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const wasOpenRef = useRef(false);
  const wipeTimers = useRef<number[]>([]);

  const pick = (fr: string, en: string, ar: string) =>
    locale === "ar" ? ar : locale === "en" ? en : fr;

  useEffect(() => {
    const syncSession = () => {
      const session = getSession();
      setLoggedIn(Boolean(session));
      setUserName(session?.user?.name ?? "");
    };
    syncSession();
    setMounted(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMq = () => setReduced(mq.matches);
    mq.addEventListener("change", onMq);
    const offSession = onSessionChange(syncSession);
    return () => {
      mq.removeEventListener("change", onMq);
      offSession();
    };
  }, []);

  /* Scrolled morph + reading-progress trail (rAF-throttled, --sp in Space) */
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setScrolled(window.scrollY > 12);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => () => wipeTimers.current.forEach((id) => window.clearTimeout(id)), []);

  /* Drawer open: lock scroll, Esc closes, focus lands on Fermer */
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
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
    window.addEventListener("keydown", onKey);
    const raf = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf);
    };
  }, [open]);

  /* Focus returns to the Menu trigger when the drawer closes */
  useEffect(() => {
    if (wasOpenRef.current && !open) triggerRef.current?.focus({ preventScroll: true });
    wasOpenRef.current = open;
  }, [open]);

  const navigate = useCallback(
    (href: string, label: string, opts?: { fromDrawer?: boolean }) => {
      if (href === pathname) {
        if (opts?.fromDrawer) {
          setOpen(false);
        } else {
          window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        }
        return;
      }
      setOpen(false);
      wipeTimers.current.forEach((id) => window.clearTimeout(id));
      wipeTimers.current = [];
      const later = (ms: number, fn: () => void) => {
        wipeTimers.current.push(window.setTimeout(fn, ms));
      };
      if (reduced) {
        router.push(href);
        return;
      }
      if (opts?.fromDrawer) {
        /* Drawer sheet becomes the chapter card in place, then lifts */
        setWipe({ label, phase: "hold", entered: true });
        router.push(href);
        later(340, () => setWipe({ label, phase: "reveal", entered: true }));
        later(820, () => setWipe(null));
      } else {
        setWipe({ label, phase: "cover", entered: false });
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            setWipe((w) => (w && w.phase === "cover" ? { ...w, entered: true } : w))
          )
        );
        later(280, () => {
          router.push(href);
          setWipe({ label, phase: "hold", entered: true });
        });
        later(440, () => setWipe({ label, phase: "reveal", entered: true }));
        later(920, () => setWipe(null));
      }
      later(60, () =>
        document.getElementById("contenu-principal")?.focus({ preventScroll: true })
      );
    },
    [pathname, reduced, router]
  );

  const onNavClick =
    (href: string, label: string, opts?: { fromDrawer?: boolean }) =>
    (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      e.preventDefault();
      navigate(href, label, opts);
    };

  const accountHref = mounted && loggedIn ? PRODUCT_ROUTES.dashboard : PRODUCT_ROUTES.login;
  const accountLabel = mounted && loggedIn ? t("nav.dashboard") : t("nav.login");
  const accountWipeLabel = mounted && loggedIn ? t("dash.space") : t("nav.login");

  /* rf-drawer-item stagger */
  const itemStyle = (delay: number): CSSProperties =>
    reduced
      ? { opacity: 1, transform: "none", transition: "none" }
      : {
          opacity: open ? 1 : 0,
          transform: open ? "translateY(0)" : "translateY(18px)",
          transition:
            "opacity .3s cubic-bezier(0.23,1,0.32,1), transform .34s cubic-bezier(0.23,1,0.32,1)",
          transitionDelay: open ? `${0.05 + delay}s` : "0s",
        };

  const drawerStyle: CSSProperties = {
    transform: open ? "translateY(0)" : "translateY(-102%)",
    visibility: open ? "visible" : "hidden",
    transition: reduced
      ? "none"
      : open
        ? "transform .38s cubic-bezier(0.32,0.72,0,1), visibility 0s, background-color .35s ease, color .35s ease"
        : "transform .36s cubic-bezier(0.32,0.72,0,1), visibility 0s linear .36s, background-color .35s ease, color .35s ease",
  };
  const layerStyle: CSSProperties = {
    transform: open ? "translateY(0)" : "translateY(-102%)",
    visibility: open ? "visible" : "hidden",
    transition: reduced
      ? "none"
      : open
        ? "transform .4s cubic-bezier(0.32,0.72,0,1) .07s, visibility 0s"
        : "transform .4s cubic-bezier(0.32,0.72,0,1) .07s, visibility 0s linear .47s",
  };

  const wipeSheetStyle = (ink: boolean): CSSProperties => {
    if (!wipe) return {};
    const covered = wipe.phase === "hold" || (wipe.phase === "cover" && wipe.entered);
    return {
      transform:
        wipe.phase === "reveal"
          ? "translateY(-102%)"
          : covered
            ? "translateY(0)"
            : "translateY(102%)",
      visibility: "visible",
      transition:
        wipe.phase === "cover"
          ? `transform .26s cubic-bezier(0.77,0,0.175,1)${ink ? " .055s" : ""}`
          : wipe.phase === "reveal"
            ? `transform .4s cubic-bezier(0.23,1,0.32,1)${ink ? "" : " .055s"}`
            : "none",
    };
  };
  const wipeLabelStyle: CSSProperties = !wipe
    ? {}
    : wipe.phase === "reveal"
      ? { opacity: 0, transform: "translateY(-10px)", transition: "opacity .14s ease, transform .14s ease" }
      : wipe.phase === "hold" || wipe.entered
        ? {
            opacity: 1,
            transform: "translateY(0)",
            transition:
              wipe.phase === "hold"
                ? "opacity .22s ease, transform .3s cubic-bezier(0.23,1,0.32,1)"
                : "opacity .22s ease .16s, transform .3s cubic-bezier(0.23,1,0.32,1) .16s",
          }
        : { opacity: 0, transform: "translateY(14px)", transition: "none" };

  const segmentedBtn = (active: boolean) =>
    `min-h-11 px-4 py-2.5 text-sm font-extrabold transition-colors duration-200 motion-reduce:transition-none ${
      active
        ? "bg-[var(--dr-text)] text-[var(--dr-bg)]"
        : "text-[var(--dr-dim)] hover:text-[var(--dr-accent-text)]"
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)]">
        <div
          data-scrolled={scrolled}
          className={`relative overflow-hidden border backdrop-blur-xl transition-[margin,border-radius,background-color,border-color,box-shadow] duration-[380ms] ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none ${
            scrolled
              ? "mx-3 rounded-b-[999px] border-[#bcc7ae] bg-[rgb(245_246_243/0.9)] shadow-[var(--rf-shadow-float)] sm:mx-5 dark:border-[#4f6049] dark:bg-[rgb(29_39_30/0.85)]"
              : "border-transparent bg-[rgb(245_246_243/0.7)] dark:bg-[rgb(29_39_30/0.6)]"
          }`}
        >
          <nav
            aria-label={t("pub.a11y.mainNav")}
            className={`${SHELL} flex h-[4.5rem] items-center justify-between gap-3`}
          >
            <Link
              href="/"
              aria-label={t("pub.a11y.homeLink")}
              onClick={onNavClick("/", t("nav.home"))}
              className={`${PRESS} shrink-0 rounded-full`}
            >
              <span
                className={`inline-flex origin-left transition-transform duration-[380ms] ease-[cubic-bezier(0.77,0,0.175,1)] rtl:origin-right motion-reduce:transition-none ${
                  scrolled ? "scale-90" : ""
                }`}
              >
                <RafiLogo size={38} reveal />
              </span>
            </Link>
            <div className="flex items-center gap-2 sm:gap-4">
              <Link
                href={accountHref}
                onClick={onNavClick(accountHref, accountWipeLabel)}
                className="hidden py-2 text-sm font-bold text-[#414c3d] transition-colors duration-200 hover:text-[#9c3809] min-[480px]:inline-flex dark:text-[#c9d2c0] dark:hover:text-[#f79a63]"
              >
                {accountLabel}
              </Link>
              <button
                ref={triggerRef}
                type="button"
                aria-expanded={open}
                aria-haspopup="dialog"
                aria-label={t("nav.menu")}
                onClick={() => setOpen(true)}
                className={`${BTN} inline-flex items-center gap-3 rounded-full bg-[#111613] py-2.5 ps-5 pe-5 text-sm font-extrabold text-[#f5f6f3] hover:bg-[#b8430a] dark:bg-[#eef1ea] dark:text-[#0e130f] dark:hover:bg-[#e85a17] dark:hover:text-[#0e130f]`}
              >
                <BtnShine />
                <BtnInner gap="gap-3">
                  {pick("Menu", "Menu", "القائمة")}
                  <Glyph open={open} />
                </BtnInner>
              </button>
            </div>
          </nav>
          <span
            ref={progressRef}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -bottom-px h-[2px] origin-left bg-[#e85a17] rtl:origin-right dark:bg-[#f2762e]"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </header>

      {/* Layered drawer: orange sheet trails the main sheet */}
      <div
        aria-hidden
        data-open={open}
        style={layerStyle}
        className="pointer-events-none fixed inset-0 z-[59] bg-[#e85a17] will-change-transform dark:bg-[#f2762e]"
      />
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("pub.a11y.mainNav")}
        aria-hidden={!open}
        data-open={open}
        style={drawerStyle}
        className="fixed inset-0 z-[60] overflow-y-auto bg-[var(--dr-bg)] text-[var(--dr-text)] will-change-transform [--dr-accent-text:#b8430a] [--dr-bg:#f5f6f3] [--dr-dim:#414c3d] [--dr-faint:#5b6654] [--dr-line-strong:rgb(17_22_19/0.34)] [--dr-line:rgb(17_22_19/0.16)] [--dr-text:#111613] dark:[--dr-accent-text:#f79a63] dark:[--dr-bg:#111613] dark:[--dr-dim:#c3cabd] dark:[--dr-faint:#9aa693] dark:[--dr-line-strong:rgb(245_246_243/0.34)] dark:[--dr-line:rgb(245_246_243/0.18)] dark:[--dr-text:#f5f6f3]"
      >
        <div className={`${SHELL} flex min-h-full flex-col pb-10 pt-[env(safe-area-inset-top)]`}>
          <div className="flex h-[4.5rem] shrink-0 items-center justify-between">
            <Link
              href="/"
              tabIndex={open ? 0 : -1}
              aria-label={t("pub.a11y.homeLink")}
              onClick={onNavClick("/", t("nav.home"), { fromDrawer: true })}
              className={`${PRESS} rounded-xl`}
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
              <BtnShine />
              <BtnInner gap="gap-3">
                {pick("Fermer", "Close", "إغلاق")}
                <Glyph open />
              </BtnInner>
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
                        onClick={onNavClick(link.href, t(link.labelKey), { fromDrawer: true })}
                        className={`group relative isolate flex w-full items-baseline gap-5 py-4 text-start transition-[padding,color,opacity] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:opacity-75 motion-reduce:transition-none sm:py-5 [@media(hover:hover)_and_(pointer:fine)]:hover:ps-[0.85rem]`}
                      >
                        <span
                          aria-hidden
                          className={`absolute inset-y-[6px] -inset-x-[14px] -z-[1] origin-left scale-x-0 rounded-[0.9rem] bg-[rgb(232_90_23/0.14)] dark:bg-[rgb(242_118_46/0.14)] transition-transform duration-[320ms] ease-[cubic-bezier(0.23,1,0.32,1)] rtl:origin-right motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-x-100 [@media(hover:hover)_and_(pointer:fine)]:group-focus-visible:scale-x-100`}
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
                            className={`h-7 w-7 shrink-0 self-center text-[var(--dr-accent-text)] transition-[opacity,transform] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] rtl:-scale-x-100 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:translate-x-[-4px] [@media(hover:hover)_and_(pointer:fine)]:translate-y-[4px] [@media(hover:hover)_and_(pointer:fine)]:opacity-0 rtl:[@media(hover:hover)_and_(pointer:fine)]:translate-x-[4px] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-y-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100`}
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <aside style={itemStyle(0.18)} className="lg:col-span-4 lg:col-start-9 lg:pt-5">
              {mounted && loggedIn ? (
                <div>
                  <p className="text-sm font-semibold text-[var(--dr-dim)]">
                    {t("dsh.home.greeting", { name: userName.split(" ")[0] ?? "" })}
                  </p>
                  <Link
                    href={PRODUCT_ROUTES.dashboard}
                    tabIndex={open ? 0 : -1}
                    onClick={onNavClick(PRODUCT_ROUTES.dashboard, t("dash.space"), {
                      fromDrawer: true,
                    })}
                    className={`${BTN} ${BTN_STD} mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#e85a17] text-[#0b0f0d] hover:bg-[#f2762e] dark:text-[#0e130f]`}
                  >
                    <BtnShine />
                    <BtnInner>
                      {t("nav.dashboard")}
                      <ArrowRight
                        aria-hidden
                        className={`h-5 w-5 transition-transform duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] rtl:rotate-180 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover/btn:translate-x-[3px] rtl:[@media(hover:hover)_and_(pointer:fine)]:group-hover/btn:-translate-x-[3px]`}
                      />
                    </BtnInner>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link
                    href={PRODUCT_ROUTES.register}
                    tabIndex={open ? 0 : -1}
                    onClick={onNavClick(PRODUCT_ROUTES.register, t("nav.start"), {
                      fromDrawer: true,
                    })}
                    className={`${BTN} ${BTN_STD} inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#e85a17] text-[#0b0f0d] hover:bg-[#f2762e] dark:text-[#0e130f]`}
                  >
                    <BtnShine />
                    <BtnInner>
                      {t("hero.cta.free")}
                      <ArrowRight
                        aria-hidden
                        className={`h-5 w-5 transition-transform duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] rtl:rotate-180 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover/btn:translate-x-[3px] rtl:[@media(hover:hover)_and_(pointer:fine)]:group-hover/btn:-translate-x-[3px]`}
                      />
                    </BtnInner>
                  </Link>
                  <Link
                    href={PRODUCT_ROUTES.login}
                    tabIndex={open ? 0 : -1}
                    onClick={onNavClick(PRODUCT_ROUTES.login, t("nav.login"), {
                      fromDrawer: true,
                    })}
                    className={`${BTN} ${BTN_STD} inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--dr-line-strong)] text-[var(--dr-text)] hover:border-[#e85a17] hover:text-[var(--dr-accent-text)]`}
                  >
                    <BtnShine />
                    <BtnInner>{t("nav.login")}</BtnInner>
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
                        onClick={() => withThemeFade(() => setTheme(value))}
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

      {/* Chapter wipe: orange sheet leads, ink sheet carries the label */}
      {wipe && (
        <>
          <div
            aria-hidden
            data-phase={wipe.phase}
            style={wipeSheetStyle(false)}
            className="pointer-events-none fixed inset-0 z-[70] bg-[#e85a17] will-change-transform dark:bg-[#f2762e]"
          />
          <div
            aria-hidden
            data-phase={wipe.phase}
            style={wipeSheetStyle(true)}
            className="pointer-events-none fixed inset-0 z-[71] bg-[#111613] will-change-transform dark:bg-[#1d271e]"
          >
            <div
              style={wipeLabelStyle}
              className="flex h-full flex-col items-center justify-center gap-5 px-6 text-center"
            >
              <span className="relative inline-flex">
                <RafiLogo iconOnly size={80} className="qe-logo-mark" />
                <span
                  aria-hidden
                  className="qe-ring-sweep absolute -inset-[9px] rounded-full border-2 border-transparent border-e-[rgb(232_90_23/0.55)] border-t-[#e85a17]"
                />
              </span>
              <p className="font-display text-[clamp(2.65rem,6.2vw,4.85rem)] font-extrabold leading-none tracking-[-0.025em] text-[#f5f6f3] dark:text-[#eef1ea] rtl:leading-[1.18] rtl:[letter-spacing:0]">
                {wipe.label}
                <span className="text-[#e85a17] dark:text-[#f2762e]">.</span>
              </p>
            </div>
          </div>
        </>
      )}
    </>
  );
}
