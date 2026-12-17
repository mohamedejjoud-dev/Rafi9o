import type { ReactNode } from "react";
export default function PageContainer({children,className="",dir}:{children:ReactNode;className?:string;dir?:"ltr"|"rtl"}){
  return <div dir={dir} className={`qe-shell ${className}`}>{children}</div>;
}
