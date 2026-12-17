/**
 * Rafi9i — noindex layout for private segments
 * Server-only layout that keeps authenticated routes out of search
 * indexes. Renders children untouched: theme/locale providers live
 * in the root layout (one state, like the Space) — nesting a second
 * pair here split that state, so a language/theme change on the
 * auth screens reverted on leaving them.
 */
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function PrivateSegmentLayout({ children }: { children: React.ReactNode }) {
  return children;
}
