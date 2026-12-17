/**
 * Rafi9i — Admin: Premium management
 * Admins verify WhatsApp bank transfers and grant or remove Premium.
 */
"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Clock, Crown, Search, ShieldAlert, UserX } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import Image from "next/image";
import ErrorState from "@/components/shared/ErrorState";
import PageLoader from "@/components/shared/PageLoader";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useI18n } from "@/lib/i18n";
import { RF } from "@/components/design/space";
import { formatPremiumDate } from "@/lib/premium";
import type { AdminSubscriber, AdminSubscriberList, SubscriptionStatus } from "@/lib/types";

const FILTERS: Array<{ value: SubscriptionStatus | undefined; key: string }> = [
  { value: "pending", key: "admin.filter.pending" },
  { value: "premium", key: "admin.filter.premium" },
  { value: "free", key: "admin.filter.free" },
  { value: undefined, key: "admin.filter.all" },
];

const DURATIONS = [
  { months: 1, key: "admin.duration.1" },
  { months: 3, key: "admin.duration.3" },
  { months: 12, key: "admin.duration.12" },
  { months: 0, key: "admin.duration.unlimited" },
] as const;

const STATUS_STYLES: Record<SubscriptionStatus, string> = {
  pending: "bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-200",
  premium: "bg-orange-500 text-[#111613]",
  free: "border border-[var(--qe-hairline)] text-muted-foreground",
};

type PendingRemoval = { user: AdminSubscriber; isRejection: boolean } | null;

export default function AdminPremiumPage() {
  const { session } = useSession();
  const { t, locale } = useI18n();
  const { toast } = useToast();

  const [status, setStatus] = useState<SubscriptionStatus | undefined>("pending");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminSubscriberList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [durations, setDurations] = useState<Record<string, number>>({});
  const [removal, setRemoval] = useState<PendingRemoval>(null);

  const isAdmin = session?.user.role === "admin";

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api.admin
      .subscribers({ status, search: search || undefined, page })
      .then(setData)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : t("admin.toast.error")))
      .finally(() => setLoading(false));
  }, [status, search, page, t]);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  if (!session) return <PageLoader message={t("dash.opening")} />;

  if (!isAdmin) {
    return (
      <div className={`mt-10 border-b ${RF.hairline} py-20 text-center`} role="alert">
        <ShieldAlert className="mx-auto h-8 w-8 text-orange-600 dark:text-orange-400" aria-hidden />
        <h2 className={`${RF.h3} mt-4 text-foreground`}>{t("admin.forbidden")}</h2>
      </div>
    );
  }

  const activate = (user: AdminSubscriber) => {
    const months = durations[user.id] ?? 1;
    setBusyId(user.id);
    api.admin
      .activate(user.id, months || undefined)
      .then(() => {
        toast({ title: `${t("admin.toast.activated")} ${user.name}` });
        load();
      })
      .catch(() => toast({ title: t("admin.toast.error"), variant: "destructive" }))
      .finally(() => setBusyId(null));
  };

  const confirmRemoval = () => {
    if (!removal) return;
    const { user } = removal;
    setRemoval(null);
    setBusyId(user.id);
    api.admin
      .deactivate(user.id)
      .then(() => {
        toast({ title: `${t("admin.toast.deactivated")} ${user.name}` });
        load();
      })
      .catch(() => toast({ title: t("admin.toast.error"), variant: "destructive" }))
      .finally(() => setBusyId(null));
  };

  const statusBadge = (user: AdminSubscriber) => (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-extrabold ${STATUS_STYLES[user.subscription_status]}`}
    >
      {user.subscription_status === "pending" && <Clock className="h-3 w-3" aria-hidden />}
      {user.subscription_status === "premium" && <Crown className="h-3 w-3" aria-hidden />}
      {t(`admin.filter.${user.subscription_status}`)}
    </span>
  );

  const actions = (user: AdminSubscriber) => {
    const busy = busyId === user.id;
    if (user.subscription_status === "premium") {
      return (
        <button
          type="button"
          disabled={busy}
          onClick={() => setRemoval({ user, isRejection: false })}
          className="qe-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qe-hairline)] px-5 text-sm font-extrabold text-red-700 hover:border-red-400 disabled:opacity-60 dark:text-red-300"
        >
          <UserX className="h-4 w-4" aria-hidden />
          {t("admin.deactivate")}
        </button>
      );
    }
    return (
      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor={`duration-${user.id}`}>
          {t("admin.duration")}
        </label>
        <select
          id={`duration-${user.id}`}
          value={durations[user.id] ?? 1}
          onChange={(e) => setDurations((d) => ({ ...d, [user.id]: Number(e.target.value) }))}
          disabled={busy}
          className="min-h-11 cursor-pointer rounded-full border border-[var(--qe-hairline)] bg-transparent px-4 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
        >
          {DURATIONS.map((d) => (
            <option key={d.months} value={d.months}>
              {t(d.key)}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={busy}
          onClick={() => activate(user)}
          className="qe-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-[#111613] px-5 text-sm font-extrabold text-[#f5f6f3] hover:bg-orange-600 disabled:opacity-60 dark:bg-[#f5f6f3] dark:text-[#0e130f] dark:hover:bg-orange-500"
        >
          <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
          {t("admin.activate")}
        </button>
        {user.subscription_status === "pending" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setRemoval({ user, isRejection: true })}
            className="min-h-11 cursor-pointer px-2 text-sm font-extrabold text-muted-foreground transition-colors duration-200 hover:text-red-600 disabled:opacity-60 dark:hover:text-red-400"
          >
            {t("admin.reject")}
          </button>
        )}
      </div>
    );
  };

  const expiresLabel = (user: AdminSubscriber) =>
    user.subscription_status !== "premium"
      ? "—"
      : user.premium_expires_at
        ? formatPremiumDate(user.premium_expires_at, locale)
        : t("admin.unlimited");

  const items = data?.items ?? [];
  const pagination = data?.pagination;

  return (
    <div className="mt-10">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className={`${RF.h2} text-foreground`}>{t("admin.title")}</h2>
          <p className={`${RF.lead} mt-3 max-w-xl text-muted-foreground`}>{t("admin.subtitle")}</p>
        </div>
        {data && data.pending_count > 0 && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1.5 text-sm font-extrabold text-[#111613]"
            aria-live="polite"
          >
            <Clock className="h-4 w-4" aria-hidden />
            {data.pending_count} {t("admin.pending.count")}
          </span>
        )}
      </header>

      <div className="mt-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className={`flex flex-wrap gap-x-8 gap-y-1 border-b ${RF.hairline}`} role="group" aria-label={t("admin.col.status")}>
          {FILTERS.map((f) => {
            const active = status === f.value;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStatus(f.value);
                  setPage(1);
                }}
                className={`qe-press relative cursor-pointer pb-3 text-sm font-extrabold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 sm:text-base ${
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-orange-700 dark:hover:text-orange-300"
                }`}
              >
                {t(f.key)}
                <span
                  aria-hidden
                  className={`absolute inset-x-0 -bottom-px h-0.5 origin-left bg-orange-500 transition-transform duration-200 rtl:origin-right ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            );
          })}
        </div>
        <div className="sm:w-72">
          <label htmlFor="admin-search" className="mb-1 block text-sm font-extrabold text-foreground">
            {t("admin.search")}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute start-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              id="admin-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full border-b-2 border-[#7d8a72] bg-transparent py-3 pe-3 ps-7 text-base font-medium text-foreground outline-none transition-[border-color] duration-200 focus:border-orange-500 dark:border-[#3e4a41]"
            />
          </div>
        </div>
      </div>

      {loading && <div className="mt-10"><PageLoader message={t("premium.loading")} /></div>}

      {!loading && error && <div className="mt-10"><ErrorState description={error} onRetry={load} /></div>}

      {!loading && !error && items.length === 0 && (
        <div className={`mt-10 border-b ${RF.hairline} py-20 text-center`}>
          <Image src="/images/rafi9i-mark.png" alt="" width={80} height={80} className="rf-float mx-auto h-20 w-20 object-contain" />
          <h2 className={`${RF.h3} mt-4 text-foreground`}>{t("admin.empty")}</h2>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          {/* Mobile: cards */}
          <ul className="mt-8 md:hidden">
            {items.map((user) => (
              <li
                key={user.id}
                className={`${RF.row} border-b ${RF.hairline}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[1.0625rem] font-extrabold leading-snug text-foreground">{user.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                  </div>
                  {statusBadge(user)}
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <dt className="text-muted-foreground">{t("admin.col.requested")}</dt>
                    <dd className="font-medium text-foreground">
                      {formatPremiumDate(user.premium_requested_at, locale)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t("admin.col.expires")}</dt>
                    <dd className="font-medium text-foreground">{expiresLabel(user)}</dd>
                  </div>
                </dl>
                <div className="mt-5">{actions(user)}</div>
              </li>
            ))}
          </ul>

          {/* Desktop: table */}
          <div className="mt-8 hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead className={`border-b-2 border-foreground text-xs font-extrabold text-muted-foreground`}>
                <tr>
                  <th scope="col" className="px-4 py-3 text-start font-extrabold first:ps-0">{t("admin.col.user")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-extrabold first:ps-0">{t("admin.col.status")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-extrabold first:ps-0">{t("admin.col.requested")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-extrabold first:ps-0">{t("admin.col.expires")}</th>
                  <th scope="col" className="px-4 py-3 text-start font-extrabold first:ps-0">{t("admin.col.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((user) => (
                  <tr key={user.id} className={`border-b ${RF.hairline} ${user.subscription_status === "pending" ? "bg-orange-50/60 dark:bg-orange-950/20" : ""}`}>
                    <td className="px-4 py-5 first:ps-0">
                      <p className="font-extrabold text-foreground">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </td>
                    <td className="px-4 py-5 first:ps-0">{statusBadge(user)}</td>
                    <td className="whitespace-nowrap px-4 py-5 text-muted-foreground">
                      {formatPremiumDate(user.premium_requested_at, locale)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-5 text-muted-foreground">{expiresLabel(user)}</td>
                    <td className="px-4 py-5 first:ps-0">{actions(user)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination && pagination.last_page > 1 && (
            <nav className="mt-8 flex items-center justify-between gap-3" aria-label={t("admin.page")}>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className={`${RF.btnStd} cursor-pointer border border-[#7d8a72] text-foreground hover:border-foreground disabled:opacity-50 dark:border-[#3e4a41]`}
              >
                {t("admin.prev")}
              </button>
              <span className="qe-numeral text-sm text-muted-foreground">
                {t("admin.page")} {pagination.current_page} / {pagination.last_page}
              </span>
              <button
                type="button"
                disabled={page >= pagination.last_page}
                onClick={() => setPage((p) => p + 1)}
                className={`${RF.btnStd} cursor-pointer border border-[#7d8a72] text-foreground hover:border-foreground disabled:opacity-50 dark:border-[#3e4a41]`}
              >
                {t("admin.next")}
              </button>
            </nav>
          )}
        </>
      )}

      <AlertDialog open={removal !== null} onOpenChange={(open) => !open && setRemoval(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {removal?.isRejection ? t("admin.confirm.rejectTitle") : t("admin.confirm.title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {removal?.user.name} · {t("admin.confirm.text")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("admin.confirm.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemoval} className="bg-red-600 hover:bg-red-700">
              {t("admin.confirm.ok")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
