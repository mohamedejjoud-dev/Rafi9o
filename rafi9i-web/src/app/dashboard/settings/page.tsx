/**
 * Rafi9i — Dashboard · Settings. Space composition: two columns,
 * underline inputs, ruled session/danger rows. Save, logout and the
 * delete placeholder logic are unchanged.
 */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Moon, Sun, Trash2 } from "lucide-react";
import PageLoader from "@/components/shared/PageLoader";
import ThemeToggle from "@/components/navigation/ThemeToggle";
import { useTheme } from "@/lib/theme";
import { pick } from "@/components/dashboard/DashboardUI";
import { RF } from "@/components/design/space";
import { api } from "@/lib/api";
import { logout, updateSessionUser, useRequireAuth } from "@/lib/auth-client";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import type { AppLanguage } from "@/lib/types";

/** Language names are shown in their own language, whatever the UI locale. */
/* Space settings order: Français / English / العربية. */
const LANGUAGES: { code: AppLanguage; label: string }[] = [
  { code: "fr", label: "Français" },
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
];

/* Space auth/settings field treatment: underline inputs, extrabold labels. */
const inputCls =
  "w-full border-b-2 border-[#7d8a72] bg-transparent px-0 py-3 text-base font-medium text-foreground outline-none transition-[border-color] duration-200 placeholder:text-[#67735e] focus:border-orange-500 dark:border-[#3e4a41] dark:placeholder:text-[#67735e]";
const labelCls = "mb-1 block text-sm font-extrabold text-foreground";

export default function SettingsPage() {
  const { session, loading } = useRequireAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { t, locale } = useI18n();

  const [name, setName] = useState("");
  const [language, setLanguage] = useState<AppLanguage>("fr");
  const [phase, setPhase] = useState<"idle" | "loading" | "success">("idle");
  const [saved, setSaved] = useState(false);
  const { isDark } = useTheme();

  useEffect(() => {
    if (session) {
      setName(session.user.name);
      setLanguage(session.user.language ?? "fr");
    }
  }, [session]);

  if (loading || !session) return <PageLoader message={t("dsh.loading")} />;

  const save = async () => {
    if (name.trim().length < 2) {
      toast({ title: t("dsh.set.invalidName"), description: t("dsh.set.invalidNameBody") });
      return;
    }
    setPhase("loading");
    try {
      const updated = await api.profile.update({ name: name.trim(), language });
      updateSessionUser(updated);
      setSaved(true);
      setPhase("success");
      window.setTimeout(() => setPhase("idle"), 1600);
      toast({ title: t("dsh.set.saved"), description: t("dsh.set.savedBody") });
    } catch {
      setPhase("idle");
      toast({ title: t("dsh.set.saveFailed"), description: t("dsh.set.saveFailedBody") });
    }
  };

  const doLogout = () => {
    logout();
    router.push("/auth/login");
  };

  return (
    <div>
      <h2 className="sr-only">{t("dash.settings")}</h2>

      <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-2">
        {/* Profile form */}
        <article aria-labelledby="profile-settings">
          <h2 id="profile-settings" className={`${RF.h3} text-foreground`}>
            {pick(locale, "Profil", "Profile", "الملف الشخصي")}
          </h2>
          <div className="mt-7 space-y-7">
            <div>
              <label htmlFor="settings-name" className={labelCls}>
                {t("auth.register.name")}
              </label>
              <input
                id="settings-name"
                className={inputCls}
                value={name}
                onChange={(e) => { setName(e.target.value); setSaved(false); }}
                autoComplete="name"
              />
            </div>
            <div>
              <label htmlFor="settings-email" className={labelCls}>
                {t("auth.register.email")}
              </label>
              <input
                id="settings-email"
                className={`${inputCls} opacity-75`}
                value={session.user.email}
                disabled
                dir="ltr"
                aria-describedby="email-note"
              />
              <p id="email-note" className="mt-2 text-xs font-semibold text-muted-foreground">
                {t("dsh.set.emailNote")}
              </p>
            </div>
            <div>
              <p className="mb-3 text-sm font-extrabold text-foreground">{t("lang.choose")}</p>
              <div className="flex w-fit gap-1 rounded-full bg-[#eceee9] p-1 dark:bg-[#1a211d]" role="group" aria-label={t("dsh.set.languageAria")}>
                {LANGUAGES.map(({ code, label }) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={language === code}
                    onClick={() => { setLanguage(code); setSaved(false); }}
                    className={`qe-press cursor-pointer rounded-full px-4 py-2 text-sm font-bold transition-colors duration-200 ${
                      language === code
                        ? "bg-[#111613] text-[#f5f6f3] dark:bg-orange-500 dark:text-[#111613]"
                        : "text-[#333b31] hover:text-orange-700 dark:text-[#c9d2c0] dark:hover:text-orange-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs font-semibold text-muted-foreground">
                {t("dsh.set.languageNote")}
              </p>
            </div>
            <button
              type="button"
              onClick={save}
              disabled={phase === "loading"}
              aria-busy={phase === "loading"}
              className={`${RF.btnStd} cursor-pointer bg-orange-600 text-orange-50 hover:bg-orange-700 disabled:opacity-60`}
            >
              {phase === "loading" ? (
                <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden />
              ) : phase === "success" ? (
                <Check className="qe-msg h-5 w-5" strokeWidth={3} aria-hidden />
              ) : (
                pick(locale, "Enregistrer", "Save", "حفظ")
              )}
            </button>
            {saved && (
              <p role="status" className="text-sm font-semibold text-[#3e4a41] dark:text-[#93b29b]">
                {pick(locale, "Profil mis à jour.", "Profile updated.", "تم تحديث الملف الشخصي.")}
              </p>
            )}
          </div>
        </article>

        <article>
          <h2 className={`${RF.h3} text-foreground`}>{t("dash.settings")}</h2>

          {/* Theme (space settings) */}
          <div className="mt-7">
            <p className="mb-3 text-sm font-extrabold text-foreground">
              {pick(locale, "Thème", "Theme", "المظهر")}
            </p>
            <div className="flex items-center gap-3">
              <span className={`inline-flex items-center gap-1.5 text-sm font-bold transition-colors duration-200 ${!isDark ? "text-orange-700 dark:text-orange-300" : "text-[#5b6654] dark:text-[#a9b59e]"}`}>
                <Sun className="h-4 w-4" aria-hidden />
                {pick(locale, "Clair", "Light", "فاتح")}
              </span>
              <ThemeToggle />
              <span className={`inline-flex items-center gap-1.5 text-sm font-bold transition-colors duration-200 ${isDark ? "text-orange-700 dark:text-orange-300" : "text-[#5b6654] dark:text-[#a9b59e]"}`}>
                <Moon className="h-4 w-4" aria-hidden />
                {pick(locale, "Sombre", "Dark", "داكن")}
              </span>
            </div>
          </div>

          {/* Session */}
          <section className="mt-10" aria-labelledby="session-settings">
            <h3 id="session-settings" className="text-sm font-extrabold text-foreground">
              {t("dsh.set.session")}
            </h3>
            <p className={`${RF.small} mt-2 text-muted-foreground`}>
              {t("dsh.set.connectedAs")}{" "}
              <strong className="text-foreground">{session.user.email}</strong>.
            </p>
            <button
              type="button"
              onClick={doLogout}
              className={`${RF.btnStd} mt-5 cursor-pointer border border-[#7d8a72] text-foreground hover:border-foreground dark:border-[#3e4a41]`}
            >
              {t("dsh.set.logout")}
            </button>
          </section>

          {/* Danger zone */}
          <section
            className={`mt-10 border-t ${RF.hairline} pt-7`}
            aria-labelledby="danger-zone"
          >
            <h3 id="danger-zone" className="text-sm font-extrabold text-red-700 dark:text-red-300">
              {t("dsh.set.danger")}
            </h3>
            <p className={`${RF.small} mt-2 max-w-md text-muted-foreground`}>
              {t("dsh.set.dangerBody")}
            </p>
            <button
              type="button"
              onClick={() =>
                toast({
                  title: t("dsh.comingSoon"),
                  description: t("dsh.set.deleteSoonBody"),
                })
              }
              className="mt-3 inline-flex cursor-pointer items-center gap-2 py-2 text-sm font-extrabold text-red-700 transition-colors duration-200 hover:text-red-500 dark:text-red-300"
            >
              <Trash2 className="h-4 w-4" aria-hidden />
              {t("dsh.set.delete")}
            </button>
          </section>
        </article>
      </div>
    </div>
  );
}
