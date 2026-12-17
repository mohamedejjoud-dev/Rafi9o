"use client";

/**
 * Rafi9i — brand lockup + mascot (Space Logo / Mascot, App.tsx).
 * Lockup: circular fox mark, gap-2.5, wordmark height = size × 0.72;
 * with reveal the mark is uncovered by a circular mask and the
 * wordmark slides out from behind it. The wordmark image is the same
 * in every locale, exactly as in the Space (no Arabic text swap).
 * iconOnly renders the Space Mascot: qe-fox wrapper with a mood
 * (idle peek / happy hop / celebrate hop+ring / thinking sway);
 * alt defaults to "" (decorative), as in the Space. Responsive
 * h-/w- classes in className size the wrapper (the Space inline
 * size style silently defeated them; intent wins here).
 */
import Image from "next/image";
import { useI18n } from "@/lib/i18n";

export type FoxMood = "idle" | "happy" | "celebrate" | "thinking";

interface RafiLogoProps {
  iconOnly?: boolean;
  /** Height of the fox mark in px; the wordmark scales with it. */
  size?: number;
  /** Always use the white wordmark (for permanently dark surfaces like the footer). */
  onDark?: boolean;
  /**
   * Space Logo reveal: the circular mark is uncovered by a circular
   * mask and the wordmark slides out from behind it. Off by default,
   * exactly like the Space component; nav/footer opt in.
   */
  reveal?: boolean;
  /** Mascot mood (iconOnly). Remount via key replays happy/celebrate. */
  mood?: FoxMood;
  /** Mascot alt text (iconOnly); decorative by default, as in the Space. */
  alt?: string;
  className?: string;
}

// Intrinsic ratio of the wordmark asset (283x90, byte-identical to Space)
const WORDMARK_RATIO = 283 / 90;

const MOOD_CLASS: Record<FoxMood, string> = {
  idle: "qe-peek",
  happy: "qe-mood-happy",
  celebrate: "qe-mood-celebrate",
  thinking: "qe-mood-thinking",
};

export default function RafiLogo({
  iconOnly = false,
  size = 36,
  onDark = false,
  reveal = false,
  mood = "idle",
  alt = "",
  className = "",
}: RafiLogoProps) {
  const { t } = useI18n();
  const brandName = t("brand.name");

  if (iconOnly) {
    return (
      <span data-mood={mood} className={`qe-fox ${className}`}>
        <Image
          src="/images/rafi9i-mark.png"
          alt={alt}
          aria-hidden={alt ? undefined : true}
          width={size}
          height={size}
          className={`h-full w-full object-contain ${MOOD_CLASS[mood]}`}
        />
      </span>
    );
  }

  /* Space lockup: square mark, gap-2.5, wordmark height = size x 0.72 */
  const wordHeight = size * 0.72;
  const wordWidth = Math.round(wordHeight * WORDMARK_RATIO);

  return (
    <span
      data-reveal={reveal}
      className={`group/logo inline-flex items-center gap-2.5 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:transition-none ${className}`}
      role="img"
      aria-label={brandName}
    >
      <span
        className="relative inline-flex flex-none overflow-hidden rounded-full"
        style={{ width: size, height: size }}
      >
        <Image
          src="/images/rafi9i-mark.png"
          alt=""
          width={size}
          height={size}
          className={`h-full w-full object-contain transition-transform duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover/logo:-rotate-[5deg] [@media(hover:hover)_and_(pointer:fine)]:group-hover/logo:scale-105 ${
            reveal ? "qe-logo-mark" : ""
          }`}
          fetchPriority="high"
        />
        {/* rf-logo-mark-wrap shine sweep on hover */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(105deg,transparent_32%,rgb(255_255_255/0.45)_50%,transparent_68%)] -translate-x-[130%] transition-transform duration-[550ms] ease-[cubic-bezier(0.23,1,0.32,1)] rtl:translate-x-[130%] [@media(hover:hover)_and_(pointer:fine)]:group-hover/logo:translate-x-[130%] rtl:[@media(hover:hover)_and_(pointer:fine)]:group-hover/logo:-translate-x-[130%] motion-reduce:hidden"
        />
      </span>
      <span className="inline-flex overflow-hidden" style={{ height: wordHeight }}>
        {onDark ? (
          <Image
            src="/images/rafi9i-wordmark-light.png"
            alt=""
            width={wordWidth}
            height={Math.round(wordHeight)}
            className={`w-auto object-contain ${reveal ? "qe-wordmark-anim" : ""}`}
            style={{ height: wordHeight }}
          />
        ) : (
          <>
            <Image
              src="/images/rafi9i-wordmark.png"
              alt=""
              width={wordWidth}
              height={Math.round(wordHeight)}
              className={`w-auto object-contain dark:hidden ${reveal ? "qe-wordmark-anim" : ""}`}
              style={{ height: wordHeight }}
            />
            <Image
              src="/images/rafi9i-wordmark-light.png"
              alt=""
              width={wordWidth}
              height={Math.round(wordHeight)}
              className={`hidden w-auto object-contain dark:block ${reveal ? "qe-wordmark-anim" : ""}`}
              style={{ height: wordHeight }}
            />
          </>
        )}
      </span>
    </span>
  );
}
