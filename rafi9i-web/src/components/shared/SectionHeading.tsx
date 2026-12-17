/**
 * Rafi9i — SectionHeading (Space SectionHeading, App.tsx):
 * rf-h2 across 7 of 12 columns, rf-lead description across the
 * other 5, baseline-aligned. No eyebrow, no rule — the type scale
 * carries the hierarchy. `eyebrow`/`align` are accepted for
 * call-site compatibility and not rendered, as in the Space.
 */
import { RF } from "@/components/design/space";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  as?: "h1" | "h2";
  /** Id on the heading, for `aria-labelledby` on the parent section. */
  id?: string;
  /** "dark" when the section sits on an ink band. */
  tone?: "light" | "dark";
  className?: string;
}

export default function SectionHeading({
  title,
  description,
  as: Tag = "h2",
  id,
  tone = "light",
  className = "",
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div className={`grid items-end gap-5 lg:grid-cols-12 lg:gap-12 ${className}`}>
      <Tag
        id={id}
        className={`${Tag === "h1" ? RF.h1 : RF.h2} lg:col-span-7 ${
          dark ? RF.onPanelHeading : "text-foreground"
        }`}
      >
        {title}
      </Tag>
      {description && (
        <p
          className={`${RF.lead} max-w-xl lg:col-span-5 lg:pb-1 ${
            dark ? "text-[#c3cabd]" : "text-[#414c3d] dark:text-[#c9d2c0]"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
