/**
 * Rafi9i — Onboarding: quick profile personalization.
 * No space equivalent screen: aligned to the space AuthShell (ink panel +
 * underline form, Quiet Editorial tokens). Submit/skip logic unchanged.
 */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Image from "next/image";
import PublicShell from "@/components/navigation/PublicShell";
import PageLoader from "@/components/shared/PageLoader";
import { RF } from "@/components/design/space";
import { api } from "@/lib/api";
import { useRequireAuth, updateSessionUser } from "@/lib/auth-client";
import { BASIC_QUESTIONS } from "@/lib/mocks";
import { useI18n } from "@/lib/i18n";

/* Space auth field treatment: underline inputs, extrabold labels. */
const inputCls =
  "w-full border-b-2 border-[#7d8a72] bg-transparent px-0 py-3 text-base font-medium text-foreground outline-none transition-[border-color] duration-200 placeholder:text-[#67735e] focus:border-orange-500 dark:border-[#3e4a41] dark:placeholder:text-[#67735e]";
const labelCls = "mb-1 block text-sm font-extrabold text-foreground";
const selectCls =
  "h-auto w-full rounded-none border-0 border-b-2 border-[#7d8a72] bg-transparent px-0 py-3 text-base font-medium text-foreground shadow-none focus-visible:border-orange-500 focus-visible:ring-0 dark:border-[#3e4a41] dark:bg-transparent";

export default function OnboardingPage() {
  const { session, loading } = useRequireAuth();
  const router = useRouter();
  const { t } = useI18n();

  const [name, setName] = useState("");
  const [city, setCity] = useState<string>("");
  const [bacStream, setBacStream] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (session) setName(session.user.name ?? "");
  }, [session]);

  if (loading || !session) return (<PublicShell><div className="qe-shell pb-28 pt-10"><PageLoader message={t("asm.loadingSpace")} /></div></PublicShell>);

  const cityOptions = BASIC_QUESTIONS.find((q) => q.id === "city")?.options ?? [];
  const streamOptions = BASIC_QUESTIONS.find((q) => q.id === "bacStream")?.options ?? [];

  const submit = async () => {
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = "asm.onb.err.name";
    if (!city) nextErrors.city = "asm.onb.err.city";
    if (!bacStream) nextErrors.bacStream = "asm.onb.err.stream";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      const updated = await api.profile.update({
        name: name.trim(),
        city,
        bacStream,
        onboardingCompleted: true,
      });
      updateSessionUser(updated);
      setDone(true);
      router.push("/assessment/basic");
    } catch {
      setErrors({ form: "asm.onb.err.form" });
      setBusy(false);
    }
  };

  return (
    <PublicShell>
    <main className="qe-shell grid gap-12 pb-28 pt-10 lg:grid-cols-2 lg:gap-12">
      <div className="qe-stack relative rounded-[1.25rem]">
      <div className={`${RF.panel} ${RF.panelBg} ${RF.onPanel} relative h-full overflow-hidden lg:min-h-[34rem]`}>
        <span className="pointer-events-none absolute -bottom-10 -end-4" aria-hidden>
          <Image src="/images/rafi9i-mark.png" alt="" width={240} height={240} className="rf-float h-44 w-44 object-contain sm:h-60 sm:w-60" />
        </span>
        <div className="relative pe-24 sm:pe-40">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 py-1 text-sm font-bold text-[#c3cabd] transition-colors duration-200 hover:text-orange-300"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
          {t("nav.home")}
        </Link>
        <h1 className={`${RF.h1} ${RF.onPanelHeading} mt-12 max-w-md sm:mt-16`}>
          {t("asm.onb.title")}
          <span className="text-orange-400">.</span>
        </h1>
        <p className="mt-6 flex items-center gap-2 text-sm font-bold text-[#9aa693]">
          <span className="h-2 w-2 shrink-0 rounded-full bg-orange-500" aria-hidden />
          {t("asm.onb.subtitle")}
        </p>
        <p className="mt-6 max-w-sm text-sm font-semibold leading-relaxed text-[#c3cabd]">
          {session.user.name
            ? t("asm.onb.welcomeNamed", { name: session.user.name.split(" ")[0] })
            : t("asm.onb.welcome")}
        </p>
        </div>
      </div>
      </div>

      <div className="qe-rise w-full max-w-xl self-center lg:py-6">
        <div className="space-y-7">
          <div>
            <label htmlFor="name" className={labelCls}>
              {t("asm.onb.name")}
            </label>
            <input
              id="name"
              className={inputCls}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("asm.onb.namePlaceholder")}
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && (
              <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400" role="alert">
                {t(errors.name)}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="city" className={labelCls}>
              {t("asm.onb.city")}
            </label>
            <Select
              value={city}
              onValueChange={(v) => {
                setCity(v);
                setErrors((e) => ({ ...e, city: "" }));
              }}
            >
              <SelectTrigger id="city" aria-label={t("asm.onb.cityPlaceholder")} className={selectCls}>
                <SelectValue placeholder={t("asm.onb.cityPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {cityOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.city && (
              <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400" role="alert">
                {t(errors.city)}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="bacStream" className={labelCls}>
              {t("asm.onb.stream")}
            </label>
            <Select
              value={bacStream}
              onValueChange={(v) => {
                setBacStream(v);
                setErrors((e) => ({ ...e, bacStream: "" }));
              }}
            >
              <SelectTrigger
                id="bacStream"
                aria-label={t("asm.onb.streamPlaceholder")}
                className={selectCls}
              >
                <SelectValue placeholder={t("asm.onb.streamPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {streamOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.bacStream && (
              <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400" role="alert">
                {t(errors.bacStream)}
              </p>
            )}
          </div>

          {errors.form && (
            <p className="text-sm font-semibold text-red-600 dark:text-red-400" role="alert">
              {t(errors.form)}
            </p>
          )}

          <div className="flex flex-col items-start gap-4 pt-2 sm:flex-row sm:items-center sm:gap-7">
            <button
              type="button"
              onClick={submit}
              disabled={busy}
              aria-busy={busy}
              className={`${RF.btnStd} w-full cursor-pointer bg-orange-600 text-orange-50 hover:bg-orange-700 disabled:opacity-60 sm:w-auto`}
            >
              {busy && !done ? (
                <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden />
              ) : done ? (
                <Check className="qe-msg h-5 w-5" strokeWidth={3} aria-hidden />
              ) : (
                t("asm.onb.submit")
              )}
            </button>
            <button
              type="button"
              onClick={() => router.push("/assessment/basic")}
              disabled={busy}
              className="group inline-flex cursor-pointer items-center gap-2 py-2 text-sm font-extrabold text-foreground transition-colors duration-200 hover:text-orange-700 disabled:opacity-60 dark:hover:text-orange-300"
            >
              <span className="border-b-2 border-orange-500 pb-0.5">{t("asm.onb.skip")}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                aria-hidden
              />
            </button>
          </div>
        </div>
      </div>
    </main>
    </PublicShell>
  );
}
