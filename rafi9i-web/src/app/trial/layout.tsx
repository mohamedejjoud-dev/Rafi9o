/**
 * Rafi9i — noindex layout for the Premium segment, with the global
 * Index navigation + footer + Rafi FAB (PublicShell, as in the space
 * root and on the space pricing page this screen aligns to).
 */
import type { Metadata } from "next";
import PublicShell from "@/components/navigation/PublicShell";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function PrivateSegmentLayout({ children }: { children: React.ReactNode }) {
  return <PublicShell>{children}</PublicShell>;
}
