/**
 * Rafi9i — Dashboard navigation: space ruled text tabs with the orange
 * trail under the active tab (rafi9i-space DashboardPage nav). Text only,
 * wraps on mobile like the space; the agent entry is the header button.
 */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { useI18n } from "@/lib/i18n";
import { RF } from "@/components/design/space";

const DASHBOARD_NAV = [
  { href: "/dashboard", key: "dash.home" },
  { href: "/dashboard/orientation", key: "dash.orientation" },
  { href: "/dashboard/soft-skills", key: "dash.soft" },
  { href: "/dashboard/roadmap", key: "dash.roadmap" },
  { href: "/dashboard/progress", key: "dash.progress" },
  { href: "/dashboard/saved", key: "dash.saved" },
  { href: "/dashboard/settings", key: "dash.settings" },
] as const;

const ADMIN_NAV_ITEM = { href: "/dashboard/admin", key: "admin.nav" };

function isActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname.startsWith(href);
}

export default function DashboardNav() {
  const pathname = usePathname();
  const { t } = useI18n();
  const { session } = useSession();
  const items =
    session?.user.role === "admin" ? [...DASHBOARD_NAV, ADMIN_NAV_ITEM] : DASHBOARD_NAV;
  return (
    <nav
      aria-label={t("dash.space")}
      className={`mt-12 flex flex-wrap gap-x-8 gap-y-1 border-b ${RF.hairline}`}
    >
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`qe-press relative pb-3 pt-1 text-sm font-extrabold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 sm:text-base ${
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-orange-700 dark:hover:text-orange-300"
            }`}
          >
            {t(item.key)}
            <span
              aria-hidden
              className={`absolute inset-x-0 -bottom-px h-0.5 origin-left bg-orange-500 transition-transform duration-200 rtl:origin-right ${
                active ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );
}
