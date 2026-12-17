import type { ReactNode } from "react";

/** Space rf-shell (80rem) container; `focus` is rf-focus (48rem). */
export default function PageContainer({
  children,
  className = "",
  dir,
  focus = false,
}: {
  children: ReactNode;
  className?: string;
  dir?: "ltr" | "rtl";
  focus?: boolean;
}) {
  return (
    <div
      dir={dir}
      className={`${focus ? "mx-auto w-full max-w-[48rem] px-4 sm:px-6" : "qe-shell"} ${className}`}
    >
      {children}
    </div>
  );
}
