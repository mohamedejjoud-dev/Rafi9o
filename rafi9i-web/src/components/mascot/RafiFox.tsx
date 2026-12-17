/**
 * Rafi9i — Rafi the fox
 * ----------------------------------------------------
 * 1:1 port of the Space Mascot (rafi9i-space App.tsx + theme.css
 * .rf-fox): the plain circular fox mark at full size, no ground
 * shadow, gloss, sparkles or thought bubble. Moods change the
 * motion, not the artwork:
 * - neutral      → idle: gentle peek (translateY -4px, 4s), hover
 *                  tilt on fine pointers
 * - encouraging  → happy: one small hop + tilt (.55s)
 * - thinking     → slow head-tilt sway (1.6s)
 * - celebrating  → hop twice (.62s ×2) with an orange ring pulse
 * - concerned    → idle peek (the Space has no concerned mood;
 *                  the alt text still says so)
 * Keyframes are the Space rf-fox-* / rf-peek ones, scoped here
 * because globals.css only ships the qe- approximations.
 */
"use client";

import Image from "next/image";
import { useI18n } from "@/lib/i18n";

const MASCOT_SRC = "/images/rafi9i-mark.png";

export type RafiMood = "neutral" | "encouraging" | "thinking" | "celebrating" | "concerned";
export type RafiStage =
  | "welcome"
  | "assessment"
  | "thinking"
  | "result"
  | "progress"
  | "achievement"
  | "auth"
  | "onboarding"
  | "results"
  | "trial"
  | "dashboard";

export interface RafiFoxProps {
  mood?: RafiMood;
  stage?: RafiStage;
  /** Rendered size in px */
  size?: number;
  className?: string;
  /** Hide from assistive tech */
  decorative?: boolean;
}

const FOX_CSS = `
@keyframes rf9-peek{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes rf9-fox-hop{0%{transform:translateY(0) rotate(0deg)}38%{transform:translateY(-9%) rotate(-4deg)}68%{transform:translateY(0) rotate(2deg)}100%{transform:translateY(0) rotate(0deg)}}
@keyframes rf9-fox-ring{from{transform:scale(.72);opacity:.9}to{transform:scale(1.28);opacity:0}}
@keyframes rf9-fox-think{0%,100%{transform:rotate(-3.5deg) translateY(0)}50%{transform:rotate(3.5deg) translateY(-2%)}}
@keyframes rf9-fade{from{opacity:0}to{opacity:1}}
.rf9-fox{position:relative;display:inline-flex;flex:none}
.rf9-fox img{transition:transform .25s cubic-bezier(0.34,1.25,0.64,1)}
.rf9-fox[data-mood="idle"] img{animation:rf9-peek 4s ease-in-out infinite}
.rf9-fox[data-mood="happy"] img{animation:rf9-fox-hop .55s cubic-bezier(0.23,1,0.32,1) both}
.rf9-fox[data-mood="celebrate"] img{animation:rf9-fox-hop .62s cubic-bezier(0.23,1,0.32,1) 2}
.rf9-fox[data-mood="celebrate"]::after{content:"";position:absolute;inset:4%;border-radius:999px;border:2px solid rgb(232 90 23/.65);pointer-events:none;animation:rf9-fox-ring .9s cubic-bezier(0.23,1,0.32,1) both}
.dark .rf9-fox[data-mood="celebrate"]::after{border-color:rgb(242 118 46/.65)}
.rf9-fox[data-mood="thinking"] img{animation:rf9-fox-think 1.6s ease-in-out infinite}
@media(hover:hover) and (pointer:fine){.rf9-fox[data-mood="idle"]:hover img{transform:rotate(-5deg) scale(1.05)}}
@media(prefers-reduced-motion:reduce){.rf9-fox[data-mood] img,.rf9-fox[data-mood="celebrate"]::after{animation:rf9-fade .18s ease both!important;animation-delay:0s!important}}
`;

export default function RafiFox({
  mood = "encouraging",
  stage = "welcome",
  size = 140,
  className = "",
  decorative = false,
}: RafiFoxProps) {
  const { t } = useI18n();
  const thinking = mood === "thinking" || stage === "thinking";
  const celebrating = mood === "celebrating" || stage === "achievement" || stage === "result";
  const concerned = mood === "concerned" && !thinking && !celebrating;

  const altText = t(
    thinking
      ? "pub.mascot.alt.thinking"
      : celebrating
        ? "pub.mascot.alt.celebrating"
        : concerned
          ? "pub.mascot.alt.concerned"
          : "pub.mascot.alt.default"
  );

  const spaceMood = thinking
    ? "thinking"
    : celebrating
      ? "celebrate"
      : mood === "encouraging"
        ? "happy"
        : "idle";

  return (
    <span
      className={`rf9-fox ${className}`}
      data-mood={spaceMood}
      style={{ width: size, height: size }}
    >
      <style>{FOX_CSS}</style>
      <Image
        src={MASCOT_SRC}
        alt={decorative ? "" : altText}
        width={size}
        height={size}
        className="h-full w-full object-contain"
        aria-hidden={decorative ? true : undefined}
        fetchPriority={size > 150 ? "high" : undefined}
      />
    </span>
  );
}
