/**
 * Rafi9i — Dashboard · Saved items. Space favorites composition: ruled
 * rows with big orange scores and a remove text action; empty state
 * centred on a rule. Store logic unchanged.
 */
"use client";

import Link from "next/link";
import { ArrowRight, BookmarkX } from "lucide-react";
import PageLoader from "@/components/shared/PageLoader";
import { FieldRow, TextActionLink, pick } from "@/components/dashboard/DashboardUI";
import { RF } from "@/components/design/space";
import { useRequireAuth } from "@/lib/auth-client";
import { useAssessmentStore } from "@/lib/assessment-store";
import { useI18n } from "@/lib/i18n";
import { FIELDS_CATALOG, RESOURCES_CATALOG } from "@/lib/mocks";

export default function SavedPage() {
  const { session, loading } = useRequireAuth();
  const store = useAssessmentStore();
  const { t, locale } = useI18n();

  if (loading || !session) return <PageLoader message={t("dsh.loading")} />;

  const savedFields = FIELDS_CATALOG.filter((f) => store.savedFields.includes(f.id));
  const savedResources = RESOURCES_CATALOG.filter((r) => store.savedResources.includes(r.id));

  return (
    <div>
      <h2 className="sr-only">{t("dash.saved")}</h2>
      <p className={`${RF.lead} max-w-xl text-muted-foreground`}>{t("dsh.saved.subtitle")}</p>

      {/* Saved fields */}
      <section className="mt-12" aria-labelledby="saved-fields">
        <h2 id="saved-fields" className={`${RF.h3} text-foreground`}>
          {t("dsh.saved.fields")}
        </h2>
        {savedFields.length === 0 ? (
          <div className={`mt-6 border-b ${RF.hairline} py-16 text-center`}>
            <h3 className={`${RF.h3} text-foreground`}>
              {pick(locale, "Aucun favori pour l'instant", "No favorites yet", "لا مفضلات بعد")}
            </h3>
            <p className={`${RF.small} mx-auto mt-2 max-w-md text-muted-foreground`}>
              {t("dsh.saved.noFields")}{" "}
              {pick(
                locale,
                "Enregistre les domaines qui t'intéressent depuis ton résultat ou l'onglet Orientation.",
                "Save the fields that interest you from your result or the Orientation tab.",
                "احفظ المجالات التي تهمك من نتيجتك أو من تبويب التوجيه."
              )}
            </p>
            <Link
              href="/dashboard/orientation"
              className={`${RF.btnStd} ${RF.btnInk} mt-7`}
            >
              {t("dash.orientation")}
              <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
            </Link>
            <div>
              <TextActionLink className="mt-2" href="/dashboard/orientation">
                {t("dsh.saved.exploreLink")}
              </TextActionLink>
            </div>
          </div>
        ) : (
          <div className="mt-2">
            {savedFields.map((f, i) => (
              <FieldRow
                key={f.id}
                field={f}
                index={i}
                saved
                removeAction
                onToggleSave={() => store.toggleSavedField(f.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Saved resources */}
      <section className="mt-16" aria-labelledby="saved-resources">
        <h2 id="saved-resources" className={`${RF.h3} text-foreground`}>
          {t("dsh.saved.resources")}
        </h2>
        {savedResources.length === 0 ? (
          <div className={`mt-6 border-b ${RF.hairline} py-12 text-center`}>
            <p className={`${RF.small} mx-auto max-w-md text-muted-foreground`}>
              {t("dsh.saved.noResources")}
            </p>
            <TextActionLink className="mt-3" href="/results/premium">
              {t("dsh.saved.discoverLink")}
            </TextActionLink>
          </div>
        ) : (
          <ul className="mt-2">
            {savedResources.map((r) => (
              <li
                key={r.id}
                className={`${RF.row} flex items-start justify-between gap-4 border-b ${RF.hairline}`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-orange-700 dark:text-orange-300">
                    {t(`dsh.type.${r.type}`)} · {r.duration}
                  </p>
                  <h3 className={`${RF.h3} mt-2 text-foreground`}>{r.title}</h3>
                  <p className={`${RF.small} mt-2 line-clamp-2 max-w-3xl text-muted-foreground`}>
                    {r.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => store.toggleSavedResource(r.id)}
                  className="qe-press flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#7d8a72] text-muted-foreground hover:border-red-400 hover:text-red-600 dark:border-[#4f6049] dark:hover:border-red-400 dark:hover:text-red-400"
                  aria-label={t("dsh.res.remove", { title: r.title })}
                >
                  <BookmarkX className="h-5 w-5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Schools — coming soon */}
      <section className={`mt-16 border-t ${RF.hairline} pt-8`} aria-labelledby="schools-soon">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="schools-soon" className={`${RF.h3} text-foreground`}>
            {t("dsh.saved.schools")}
          </h2>
          <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[0.68rem] font-extrabold text-[#111613]">
            {t("dsh.comingSoon")}
          </span>
        </div>
        <p className={`${RF.small} mt-3 max-w-2xl text-muted-foreground`}>
          {t("dsh.saved.schoolsBody")}
        </p>
      </section>
    </div>
  );
}
