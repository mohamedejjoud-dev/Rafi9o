/**
 * Rafi9i — PublicShell
 * Shared layout for every public page: skip link, sticky navbar,
 * stretchable main (sticky-footer pattern), ink footer. Mirrors the
 * Space root (flex column, overflow-x-clip); main is focusable so
 * chapter-wipe navigation can land focus on it like the Space go().
 * Public pages wrap their content in <PublicShell> so authenticated
 * routes keep their own chrome untouched.
 */
import type { ReactNode } from "react";
import PublicNavbar from "./PublicNavbar";
import PublicFooter from "./PublicFooter";
import SkipLink from "./SkipLink";
import RafiFab from "@/components/agent/RafiFab";

export default function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[var(--rf-bg)] text-[var(--rf-text)]">
      <SkipLink />
      <PublicNavbar />
      <main id="contenu-principal" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <PublicFooter />
      <RafiFab />
    </div>
  );
}
