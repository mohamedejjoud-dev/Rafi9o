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
import { AuthMotionStyle, focusCls } from "@/components/auth/auth-ui";
import RafiFox from "@/components/mascot/RafiFox";
import { useI18n } from "@/lib/i18n";

/**
 * Space rf-page (route wrapper rise) + rf-slide-next (form column),
 * scoped here: globals.css ships neither. Slide mirrors in RTL and
 * both degrade to the Space rf-fade under reduced motion.
 */
const AUTH_SHELL_CSS = `
@keyframes rf9-page-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes rf9-slide-next{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:translateX(0)}}
@keyframes rf9-slide-prev{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:translateX(0)}}
@keyframes rf9-fade{from{opacity:0}to{opacity:1}}
.rf9-page{animation:rf9-page-in .26s cubic-bezier(0.23,1,0.32,1) both}
.rf9-slide-next{animation:rf9-slide-next .24s cubic-bezier(0.23,1,0.32,1) both}
[dir="rtl"] .rf9-slide-next{animation-name:rf9-slide-prev}
@media(prefers-reduced-motion:reduce){.rf9-page,.rf9-slide-next{animation:rf9-fade .18s ease both!important;animation-delay:0s!important}}
`;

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
      <style>{AUTH_SHELL_CSS}</style>
      <AuthMotionStyle />
      <div className="rf9-page qe-shell grid gap-12 pb-28 pt-10 lg:grid-cols-2 lg:gap-12">
        <Bend className="h-full">
          {/* Space rf-stack: orange sheet rotated behind, sand sheet
              counter-rotated; both square up on hover. */}
          <div className="group relative isolate h-full rounded-[1.25rem] before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-orange-500 before:[transform:rotate(1.15deg)_translate(6px,7px)] before:transition-transform before:duration-[450ms] before:ease-[cubic-bezier(0.34,1.25,0.64,1)] max-[40rem]:before:[transform:rotate(0.7deg)_translate(4px,5px)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:before:[transform:rotate(0.35deg)_translate(3px,4px)] motion-reduce:before:transition-none dark:before:bg-orange-400 after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] after:bg-[#d8ded0] after:[transform:rotate(-0.8deg)_translate(-5px,9px)] after:transition-transform after:duration-[450ms] after:ease-[cubic-bezier(0.34,1.25,0.64,1)] max-[40rem]:after:[transform:rotate(-0.5deg)_translate(-3px,6px)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:after:[transform:rotate(-0.25deg)_translate(-2px,5px)] motion-reduce:after:transition-none dark:after:bg-[#263126]">
            <div
              className={`${RF.panel} relative h-full overflow-hidden bg-[#111613] dark:bg-[#1d271e] lg:min-h-[34rem]`}
            >
              {/* Space Mascot size={288} mood="happy": the inline
                  288px size wins over its h-44/sm:h-60 classes in
                  the Space, so the fox bleeds at 288px everywhere. */}
              <span className="pointer-events-none absolute -bottom-10 -end-4" aria-hidden>
                <RafiFox size={288} mood="encouraging" decorative />
              </span>
              <div className="relative pe-24 sm:pe-40">
                <Link
                  href="/"
                  className={`inline-flex items-center gap-1.5 py-1 text-sm font-bold text-[#c3cabd] transition-colors duration-200 hover:text-orange-300 ${focusCls}`}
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
        <div className="rf9-slide-next w-full max-w-xl self-center lg:py-6">{children}</div>
      </div>
    </PublicShell>
  );
}
