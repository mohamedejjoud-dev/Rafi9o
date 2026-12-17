import { RF } from "./space";

/**
 * Space SectionHeading: rf-h2 across 7 of 12 columns, rf-lead
 * description across the other 5, baseline-aligned (items-end).
 * No eyebrow, no rule — the type scale carries the hierarchy.
 */
export default function SectionTitle({
  id, title, description, dark = false,
}: { id?: string; title: string; description?: string; dark?: boolean }) {
  return (
    <div className="grid items-end gap-5 lg:grid-cols-12 lg:gap-12">
      <h2
        id={id}
        className={`${RF.h2} lg:col-span-7 ${dark ? RF.onPanelHeading : "text-foreground"}`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`${RF.lead} max-w-xl lg:col-span-5 lg:pb-1 ${
            dark ? RF.onPanelDim : "text-[#414c3d] dark:text-[#c9d2c0]"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
