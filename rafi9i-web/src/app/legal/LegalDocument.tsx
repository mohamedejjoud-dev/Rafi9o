/**
 * Rafi9i — shared legal document body (client, follows the UI locale).
 * Sections are read from translation keys: `${prefix}.s{n}.title` and
 * `${prefix}.s{n}.p{m}`. `paragraphs[n - 1]` is the paragraph count of section n.
 *
 * Presentation is 1:1 with space LegalPage: PageShell header (index "—",
 * rf-h1 title, version as rf-lead), rf-pagepad, left-aligned max-w-3xl
 * column of ruled rows with orange tabular numerals and indented
 * paragraphs.
 */
"use client";

import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PageContainer from "@/components/shared/PageContainer";
import PageHeader from "@/components/design/PageHeader";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

export default function LegalDocument({
  prefix,
  path,
  titleKey,
  breadcrumbKey,
  paragraphs,
}: {
  prefix: string;
  path: string;
  titleKey: string;
  breadcrumbKey: string;
  paragraphs: number[];
}) {
  const { t, dir } = useI18n();

  return (
    <PageContainer className={RF.pagepad} dir={dir}>
      <Breadcrumbs
        items={[
          { name: t("nav.home"), path: "/" },
          { name: t(breadcrumbKey), path },
        ]}
      />

      <PageHeader index="—" title={t(titleKey)} description={t("pub.legal.version")} />

      <div className="mt-14 max-w-3xl">
        {paragraphs.map((count, index) => {
          const section = `${prefix}.s${index + 1}`;
          const headingId = `${prefix.replace(/\W/g, "-")}-s${index + 1}`;
          return (
            <section
              key={section}
              aria-labelledby={headingId}
              className={`${RF.row} border-t border-[#bcc7ae] dark:border-[#4f6049]`}
            >
              <h2
                id={headingId}
                className="flex items-baseline gap-3 text-[1.0625rem] font-extrabold leading-snug text-foreground"
              >
                <span
                  className="qe-numeral text-sm text-orange-600 dark:text-orange-400"
                  aria-hidden
                >
                  0{index + 1}
                </span>
                {t(`${section}.title`)}
              </h2>
              {Array.from({ length: count }, (_, p) => (
                <p key={p} className={`${RF.small} mt-2 ps-8 text-[#414c3d] dark:text-[#c9d2c0]`}>
                  {t(`${section}.p${p + 1}`)}
                </p>
              ))}
            </section>
          );
        })}
      </div>
    </PageContainer>
  );
}
