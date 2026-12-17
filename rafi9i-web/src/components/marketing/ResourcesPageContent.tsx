"use client";

import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PageHeader from "@/components/design/PageHeader";
import ResourcesExplorer from "@/components/marketing/ResourcesExplorer";
import { useI18n } from "@/lib/i18n";

export default function ResourcesPageContent() {
  const { t } = useI18n();

  return (
    <>
      <Breadcrumbs
        items={[
          { name: t("nav.home"), path: "/" },
          { name: t("nav.resources"), path: "/resources" },
        ]}
      />
<PageHeader index="03" eyebrow={t("resources.eyebrow")} title={t("resources.title")} description={t("resources.description")} />
      <div className="mt-10">
        <ResourcesExplorer />
      </div>
    </>
  );
}
