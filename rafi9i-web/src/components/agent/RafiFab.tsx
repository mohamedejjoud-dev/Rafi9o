"use client";

/**
 * Rafi9i — RafiFab (Space RafiFab, App.tsx): quick-actions fox.
 * 4.5rem ink disc with the mascot + orange plus badge (rotates to x
 * when open, pulse ring while open); three labelled actions stagger
 * in above it. Hidden on agent / assessment / auth routes, as in
 * the Space. Session-aware third action (dashboard vs start).
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { Bot, ClipboardCheck, Home, Plus, Sparkles, type LucideIcon } from "lucide-react";
import RafiLogo from "@/components/ui/RafiLogo";
import { getSession, onSessionChange } from "@/lib/api";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import { useI18n } from "@/lib/i18n";

const HIDDEN_PREFIXES = ["/agent", "/assessment", "/auth/login", "/auth/register"];

export default function RafiFab() {
  const pathname = usePathname();
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const sync = () => setLoggedIn(Boolean(getSession()));
    sync();
    return onSessionChange(sync);
  }, []);

  if (HIDDEN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return null;
  }

  const pick = (fr: string, en: string, ar: string) =>
    locale === "ar" ? ar : locale === "en" ? en : fr;

  const items: { icon: LucideIcon; label: string; href: string }[] = [
    { icon: Bot, label: t("nav.agent"), href: "/agent" },
    {
      icon: ClipboardCheck,
      label: pick("Mon évaluation", "My assessment", "تقييمي"),
      href: loggedIn ? "/assessment/basic" : PRODUCT_ROUTES.register,
    },
    loggedIn
      ? { icon: Home, label: t("dash.space"), href: PRODUCT_ROUTES.dashboard }
      : { icon: Sparkles, label: t("nav.start"), href: PRODUCT_ROUTES.register },
  ];

  return (
    <div
      data-open={open}
      className="qe-fab fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] end-5 z-50 flex flex-col items-end gap-3"
    >
      {open &&
        items.map((item, i) => (
          <div
            key={item.label}
            className="qe-fab-item flex items-center gap-2.5"
            style={{ "--d": `${i * 0.04}s` } as CSSProperties}
          >
            <span className="rounded-full bg-[rgb(17_22_19/0.95)] px-3 py-1.5 text-xs font-bold text-[#f5f6f3] shadow-[var(--rf-shadow-float)] dark:bg-[#eef1ea] dark:text-[#0e130f]">
              {item.label}
            </span>
            <Link
              href={item.href}
              aria-label={item.label}
              onClick={() => setOpen(false)}
              className="qe-press flex h-12 w-12 items-center justify-center rounded-full border border-orange-200 bg-white text-orange-700 hover:bg-orange-50 dark:border-[#64755a] dark:bg-[#263126] dark:text-orange-300"
            >
              <item.icon className="h-5 w-5" aria-hidden />
            </Link>
          </div>
        ))}
      <button
        type="button"
        data-open={open}
        aria-expanded={open}
        aria-label={pick(
          "Actions rapides avec Rafi",
          "Quick actions with Rafi",
          "إجراءات سريعة مع رافي",
        )}
        onClick={() => setOpen((v) => !v)}
        className="qe-fab-main relative flex h-[4.5rem] w-[4.5rem] cursor-pointer items-center justify-center rounded-full bg-[#111613] shadow-[var(--rf-shadow-float)] ring-4 ring-[#f5f6f3] dark:bg-[#263126] dark:ring-[#64755a]"
      >
        <RafiLogo key={String(open)} iconOnly size={56} mood={open ? "happy" : "idle"} />
        <span
          aria-hidden
          className={`absolute -end-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-[#0b0f0d] transition-transform dark:text-[#0e130f] duration-200 ${
            open ? "rotate-45" : ""
          }`}
        >
          <Plus className="h-4 w-4" strokeWidth={3} />
        </span>
      </button>
    </div>
  );
}
