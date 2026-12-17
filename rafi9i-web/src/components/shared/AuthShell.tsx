/**
 * Rafi9i — Auth shell
 * -------------------
 * 1:1 port of the Space AuthShell (rafi9i-space/client/src/App.tsx):
 * inside the public chrome (navbar + footer, like the Space root), a
 * two-column shell — left the ink color-stack panel (back link, huge
 * headline with the orange accent words, tagline, fox bleeding off the
 * bottom-end corner, pointer Bend tilt), right the form column.
 * Deliberate deviation: the Space tagline reads
 * "{auth.subtitle} · {status.demo}" ("Copilote d'orientation · Mode
 * Démo"); on the real site the "Mode Démo" part is dropped.
 * Colors are the Space pine/sand/stone values as arbitrary hexes: the
 * web pine/slate scales differ from the Space ones, and globals.css
 * force-recolors slate/stone text utilities in light mode.
 */
"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PublicShell from "@/components/navigation/PublicShell";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

/** Space Bend: pointer-driven perspective tilt (max 2.4° here),
 *  springs flat on leave. Fine pointers only; touch and
 *  reduced-motion stay flat. */
function Bend({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [bending, setBending] = useState(false);
  const max = 2.4;
  const onMove = (e: PointerEvent) => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--by", `${(px * max * 2).toFixed(2)}deg`);
    el.style.setProperty("--bx", `${(-py * max * 2).toFixed(2)}deg`);
    setBending(true);
  };
  const onLeave = () => {
    const el = ref.current;
    if (el) {
      el.style.setProperty("--bx", "0deg");
      el.style.setProperty("--by", "0deg");
    }
    setBending(false);
  };
  return (
    <div
      ref={ref}
      data-bending={bending}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`[transform:perspective(1100px)_rotateX(var(--bx,0deg))_rotateY(var(--by,0deg))] [transform-style:preserve-3d] will-change-transform motion-safe:transition-transform motion-safe:duration-[450ms] motion-safe:ease-[cubic-bezier(0.34,1.25,0.64,1)] data-[bending=true]:motion-safe:duration-[120ms] data-[bending=true]:motion-safe:ease-out ${className}`}
    >
      {children}
    </div>
  );
}

export default function AuthShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();

  return (
    <PublicShell>
      <div className="qe-shell grid gap-12 pb-28 pt-10 lg:grid-cols-2 lg:gap-12">
        <Bend className="h-full">
          {/* Space rf-stack: orange sheet rotated behind, sand sheet
              counter-rotated; both square up on hover. */}
          <div className="group relative isolate h-full rounded-[1.25rem] before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-orange-500 before:[transform:rotate(1.15deg)_translate(6px,7px)] before:transition-transform before:duration-[450ms] before:ease-[cubic-bezier(0.34,1.25,0.64,1)] group-hover:before:[transform:rotate(0.35deg)_translate(3px,4px)] motion-reduce:before:transition-none after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] after:bg-[#d8ded0] after:[transform:rotate(-0.8deg)_translate(-5px,9px)] after:transition-transform after:duration-[450ms] after:ease-[cubic-bezier(0.34,1.25,0.64,1)] group-hover:after:[transform:rotate(-0.25deg)_translate(-2px,5px)] motion-reduce:after:transition-none dark:after:bg-[#263126]">
            <div
              className={`${RF.panel} relative h-full overflow-hidden bg-[#111613] dark:bg-[#1d271e] lg:min-h-[34rem]`}
            >
              <span className="pointer-events-none absolute -bottom-10 -end-4" aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element -- Space Mascot is a plain img */}
                <img
                  src="/images/rafi9i-mark.png"
                  alt=""
                  width={288}
                  height={288}
                  className="qe-mood-happy h-44 w-44 object-contain sm:h-60 sm:w-60"
                />
              </span>
              <div className="relative pe-24 sm:pe-40">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 py-1 text-sm font-bold text-[#c3cabd] transition-colors duration-200 hover:text-orange-300"
                >
                  <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
                  {t("nav.home")}
                </Link>
                <h1
                  className={`${RF.h1} mt-12 max-w-md !text-[#f5f6f3] sm:mt-16 dark:!text-[#eef1ea]`}
                >
                  {t("auth.title")}{" "}
                  <span className="text-orange-400">{t("auth.titleItalic")}</span>
                </h1>
                <p className="mt-6 flex items-center gap-2 text-sm font-bold text-[#9aa693]">
                  <span className="h-2 w-2 rounded-full bg-orange-500" aria-hidden />
                  {t("auth.subtitle")}
                </p>
              </div>
            </div>
          </div>
        </Bend>
        <div className="qe-rise w-full max-w-xl self-center lg:py-6">{children}</div>
      </div>
    </PublicShell>
  );
}
