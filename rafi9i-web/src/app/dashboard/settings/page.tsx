/**
 * Rafi9i — Dashboard · Settings. Space composition: two columns,
 * underline inputs, ruled session/danger rows. Save, logout and the
 * delete placeholder logic are unchanged.
 */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, Trash2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageLoader from "@/components/shared/PageLoader";
import FoxGuide from "@/components/fox/FoxGuide";
import { pick } from "@/components/dashboard/DashboardUI";
import { RF } from "@/components/design/space";
import { api } from "@/lib/api";
import { logout, updateSessionUser, useRequireAuth } from "@/lib/auth-client";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import type { AppLanguage } from "@/lib/types";

/** Language names are shown in their own language, whatever the UI locale. */
const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  fr: "Français",
  ar: "العربية",
  en: "English",
};

/* Space auth/settings field treatment: underline inputs, extrabold labels. */
const inputCls =
  "w-full border-b-2 border-[#7d8a72] bg-transparent px-0 py-3 text-base font-medium text-foreground outline-none transition-[border-color] duration-200 placeholder:text-muted-foreground focus:border-orange-500 dark:border-[#4f6049]";
const labelCls = "mb-1 block text-sm font-extrabold text-foreground";

export default function SettingsPage() {
  const { session, loading } = useRequireAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { t, locale } = useI18n();

  const [name, setName] = useState("");
  const [language, setLanguage] = useState<AppLanguage>("fr");
  const [saving, setSaving] = useState(false);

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
    setSaving(true);
    try {
      const updated = await api.profile.update({ name: name.trim(), language });
      updateSessionUser(updated);
      toast({ title: t("dsh.set.saved"), description: t("dsh.set.savedBody") });
    } catch {
      toast({ title: t("dsh.set.saveFailed"), description: t("dsh.set.saveFailedBody") });
    } finally {
      setSaving(false);
    }
  };

  const doLogout = () => {
    logout();
    router.push("/auth/login");
  };

  return (
    <div>
      <h2 className="sr-only">{t("dash.settings")}</h2>
      <p className={`${RF.lead} max-w-xl text-muted-foreground`}>{t("dsh.set.subtitle")}</p>
      <div className="mt-8">
        <FoxGuide stage="dashboard" mood="neutral" compact message={t("dsh.set.fox")} />
      </div>

      <div className="mt-12 grid gap-x-12 gap-y-12 lg:grid-cols-2">
        {/* Profile form */}
        <article aria-labelledby="profile-settings">
          <h2 id="profile-settings" className={`${RF.h3} text-foreground`}>
            {pick(locale, "Profil", "Profile", "الملف الشخصي")}
          </h2>
          <div className="mt-7 space-y-7">
            <div>
              <label htmlFor="settings-name" className={labelCls}>
                {t("dsh.set.fullName")}
              </label>
              <input
                id="settings-name"
                className={inputCls}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>
            <div>
              <label htmlFor="settings-email" className={labelCls}>
                {t("dsh.set.email")}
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
              <label htmlFor="settings-language" className={labelCls}>
                {t("dsh.set.language")}
              </label>
              <Select value={language} onValueChange={(v) => setLanguage(v as AppLanguage)}>
                <SelectTrigger
                  id="settings-language"
                  aria-label={t("dsh.set.languageAria")}
                  className="h-auto w-full rounded-none border-0 border-b-2 border-[#7d8a72] bg-transparent px-0 py-3 text-base font-medium text-foreground shadow-none focus-visible:border-orange-500 focus-visible:ring-0 dark:border-[#4f6049] dark:bg-transparent"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(LANGUAGE_LABELS) as AppLanguage[]).map((l) => (
                    <SelectItem key={l} value={l}>
                      {LANGUAGE_LABELS[l]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="mt-2 text-xs font-semibold text-muted-foreground">
                {t("dsh.set.languageNote")}
              </p>
            </div>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              aria-busy={saving}
              className={`${RF.btnStd} ${RF.btnOrange} cursor-pointer disabled:opacity-60`}
            >
              {saving && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
              {t("dsh.set.save")}
            </button>
          </div>
        </article>

        <article>
          <h2 className={`${RF.h3} text-foreground`}>{t("dash.settings")}</h2>

          {/* Session */}
          <section className="mt-7" aria-labelledby="session-settings">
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
              className={`${RF.btnStd} ${RF.btnOutline} mt-5 cursor-pointer`}
            >
              <LogOut className="h-5 w-5 rtl:rotate-180" aria-hidden />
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
