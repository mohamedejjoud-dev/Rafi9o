/**
 * Rafi9i — FoxPlaceholder
 * Lightweight stand-in for the mascot in image-light contexts: the
 * plain Space fox mark at full size with the idle peek, no disc.
 */
"use client";

import RafiFox from "./RafiFox";

export default function FoxPlaceholder({
  size = 72,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return <RafiFox mood="neutral" size={size} className={className} decorative />;
}
