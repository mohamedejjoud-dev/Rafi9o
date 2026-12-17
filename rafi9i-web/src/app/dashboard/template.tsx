/**
 * Rafi9i — Dashboard template (the dashboard layout persists between its
 * pages): re-mounts on navigation, so tabs slide in like the space
 * rf-slide-next (18px, .24s, mirrored in RTL). First load is static.
 */
"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

let hasNavigated = false;

export default function Template({ children }: { children: ReactNode }) {
  const [animate] = useState(() => hasNavigated);
  const reduceMotion = useReducedMotion();
  const { dir } = useI18n();

  useEffect(() => {
    hasNavigated = true;
  }, []);

  if (!animate || reduceMotion) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0, x: dir === "rtl" ? -18 : 18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </motion.div>
  );
}
