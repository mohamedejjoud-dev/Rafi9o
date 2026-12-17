"use client";

import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PageHeader from "@/components/design/PageHeader";
import ResourcesExplorer from "@/components/marketing/ResourcesExplorer";
import { useI18n } from "@/lib/i18n";

export default function ResourcesPageContent() {
  const { t } = useI18n();

  return (
    // Route wrapper already pads pt-8; top up to the space pagepad
    // (pt-12 → sm:pt-16) and close with pb-28.
    <div className="pb-28 pt-4 sm:pt-8">
      <Breadcrumbs
        items={[
          { name: t("nav.home"), path: "/" },
          { name: t("nav.resources"), path: "/resources" },
        ]}
      />
      <PageHeader
        index="03"
        eyebrow={t("resources.eyebrow")}
        title={t("resources.title")}
        description={t("resources.description")}
      />
      <div className="mt-14">
        <ResourcesExplorer />
      </div>
    </div>
  );
}
