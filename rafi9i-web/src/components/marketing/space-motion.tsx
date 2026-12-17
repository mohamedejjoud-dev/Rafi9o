/**
 * Rafi9i — Space motion primitives for Home / Resources / Pricing.
 * ----------------------------------------------------
 * Mirrors the rf-* motion classes of the accepted Space source
 * (rafi9i-space/client/src/theme.css) that globals.css does not ship
 * yet: button shine, typewriter caret, schools marquee, pop/peek,
 * crossfade-blur icons, slide-next, reveal variants (rise/diagonal),
 * tilted fan + tilt tag, expand-in-place, accordion, ruled tabs.
 *
 * Render <SpaceMotionStyles /> once per page (home, resources,
 * pricing); the hrp-* classes below are then available to every
 * marketing component on that page. Values are copied 1:1 from
 * theme.css, including RTL mirroring and reduced-motion handling.
 */
"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const CSS = `
.hrp-btn{position:relative;overflow:hidden;isolation:isolate;transition:transform .14s var(--qe-ease-out,cubic-bezier(.23,1,.32,1)),background-color .18s ease,color .18s ease,border-color .18s ease,opacity .18s ease}
.hrp-btn:active{transform:scale(.97)}
.hrp-btn svg{transition:transform .18s var(--qe-ease-out,cubic-bezier(.23,1,.32,1))}
@media(hover:hover) and (pointer:fine){.hrp-btn:hover svg.hrp-arrow{transform:translateX(3px)}[dir="rtl"] .hrp-btn:hover svg.hrp-arrow{transform:translateX(-3px) rotate(180deg)}}
.hrp-btn::after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(105deg,transparent 35%,rgb(255 255 255/.28) 50%,transparent 65%);transform:translateX(-130%);transition:transform .5s var(--qe-ease-out,cubic-bezier(.23,1,.32,1));pointer-events:none}
[dir="rtl"] .hrp-btn::after{transform:translateX(130%)}
@media(hover:hover) and (pointer:fine){.hrp-btn:hover::after{transform:translateX(130%)}[dir="rtl"] .hrp-btn:hover::after{transform:translateX(-130%)}}
.hrp-btn>*{position:relative;z-index:2}
@keyframes hrp-caret{0%,45%{opacity:1}50%,95%{opacity:0}}
.hrp-caret{display:inline-block;width:3px;height:1.05em;margin-inline-start:2px;vertical-align:text-bottom;border-radius:2px;background:#e85a17;animation:hrp-caret 1.05s steps(1) infinite}
.dark .hrp-caret{background:#f2762e}
.hrp-marquee{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.hrp-marquee-track{display:flex;width:max-content;animation:hrp-marquee 58s linear infinite}
@media(hover:hover) and (pointer:fine){.hrp-marquee:hover .hrp-marquee-track{animation-play-state:paused}}
@keyframes hrp-marquee{to{transform:translateX(-50%)}}
[dir="rtl"] .hrp-marquee-track{animation-direction:reverse}
@keyframes hrp-pop-in{from{opacity:0;transform:translateY(-4px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
.hrp-pop{animation:hrp-pop-in .18s var(--qe-ease-out,cubic-bezier(.23,1,.32,1)) both;transform-origin:top right}
[dir="rtl"] .hrp-pop{transform-origin:top left}
@keyframes hrp-peek{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.hrp-peek{animation:hrp-peek 4s ease-in-out infinite}
.hrp-xfade{position:relative;display:inline-flex;flex:none}
.hrp-xfade>svg{position:absolute;inset:0;margin:auto;transition:opacity .22s var(--qe-ease-out,cubic-bezier(.23,1,.32,1)),filter .22s var(--qe-ease-out,cubic-bezier(.23,1,.32,1)),transform .22s var(--qe-ease-out,cubic-bezier(.23,1,.32,1))}
.hrp-xfade>svg[data-show="false"]{opacity:0;filter:blur(4px);transform:scale(.72) rotate(-14deg)}
.hrp-xfade>svg[data-show="true"]{opacity:1;filter:blur(0);transform:scale(1) rotate(0deg)}
@keyframes hrp-slide-next{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:translateX(0)}}
@keyframes hrp-slide-prev{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:translateX(0)}}
.hrp-slide-next{animation:hrp-slide-next .24s var(--qe-ease-out,cubic-bezier(.23,1,.32,1)) both}
[dir="rtl"] .hrp-slide-next{animation-name:hrp-slide-prev}
.hrp-reveal{opacity:0;transform:translateY(16px);transition:opacity .5s var(--qe-ease-out,cubic-bezier(.23,1,.32,1)),transform .5s var(--qe-ease-out,cubic-bezier(.23,1,.32,1));transition-delay:var(--d,0s)}
.hrp-reveal.hrp-in{opacity:1;transform:translateY(0)}
.hrp-reveal-diagonal{opacity:1;transform:none;transition:clip-path .72s var(--qe-ease-out,cubic-bezier(.23,1,.32,1)),opacity .5s ease;transition-delay:var(--d,0s);clip-path:polygon(0 0,0 0,-18% 100%,0 100%)}
.hrp-reveal-diagonal.hrp-in{clip-path:polygon(0 0,118% 0,100% 100%,0 100%)}
[dir="rtl"] .hrp-reveal-diagonal{clip-path:polygon(100% 0,100% 0,118% 100%,100% 100%)}
[dir="rtl"] .hrp-reveal-diagonal.hrp-in{clip-path:polygon(100% 0,-18% 0,0 100%,100% 100%)}
.hrp-reveal-clip{opacity:1;transform:none;transition:clip-path .72s var(--qe-ease-out,cubic-bezier(.23,1,.32,1)),opacity .5s ease;transition-delay:var(--d,0s);clip-path:inset(-2% -2% 102% -2%)}
.hrp-reveal-clip.hrp-in{clip-path:inset(-2% -2% -2% -2%)}
.hrp-reveal-sweep{opacity:0;transform:translateY(10px);transition:opacity .55s ease,transform .65s var(--qe-ease-out,cubic-bezier(.23,1,.32,1)),clip-path .72s var(--qe-ease-out,cubic-bezier(.23,1,.32,1));transition-delay:var(--d,0s);clip-path:inset(-2% 102% -2% -2%)}
[dir="rtl"] .hrp-reveal-sweep{clip-path:inset(-2% -2% -2% 102%)}
.hrp-reveal-sweep.hrp-in{opacity:1;transform:translateY(0);clip-path:inset(-2% -2% -2% -2%)}
.hrp-fan-card{transform:rotate(var(--tilt,0deg)) translateY(var(--lift,0px));transform-origin:50% 115%;transition:transform .38s cubic-bezier(.34,1.25,.64,1),background-color .25s ease,color .25s ease,border-color .25s ease}
@media(hover:hover) and (pointer:fine){.hrp-fan-card:hover{transform:rotate(0deg) translateY(-8px)}}
.hrp-fan-card[data-active="true"]{transform:rotate(0deg) translateY(-10px)}
.hrp-fan-card:active{transform:rotate(0deg) translateY(-4px) scale(.98)}
.hrp-expand{display:grid;grid-template-rows:0fr;transition:grid-template-rows .34s var(--qe-ease-in-out,cubic-bezier(.77,0,.175,1))}
.hrp-expand[data-open="true"]{grid-template-rows:1fr}
.hrp-expand>div{overflow:hidden;min-height:0}
.hrp-expand-inner{opacity:0;transform:translateY(-6px);visibility:hidden;transition:opacity .26s ease .05s,transform .3s var(--qe-ease-out,cubic-bezier(.23,1,.32,1)) .05s,visibility 0s linear .34s}
.hrp-expand[data-open="true"] .hrp-expand-inner{opacity:1;transform:translateY(0);visibility:visible;transition:opacity .26s ease .05s,transform .3s var(--qe-ease-out,cubic-bezier(.23,1,.32,1)) .05s,visibility 0s}
.hrp-tilt-tag{display:inline-block;transform:rotate(-2.5deg);transition:transform .25s cubic-bezier(.34,1.25,.64,1)}
.group:hover .hrp-tilt-tag,[data-open="true"] .hrp-tilt-tag{transform:rotate(0deg)}
.hrp-accordion{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s var(--qe-ease-in-out,cubic-bezier(.77,0,.175,1))}
.hrp-accordion[data-open="true"]{grid-template-rows:1fr}
.hrp-accordion>div{overflow:hidden;min-height:0;visibility:hidden;transition:visibility 0s linear .28s}
.hrp-accordion[data-open="true"]>div{visibility:visible;transition:visibility 0s}
.hrp-tab{position:relative;transition:color .18s ease,transform .14s var(--qe-ease-out,cubic-bezier(.23,1,.32,1))}
.hrp-tab::after{content:"";position:absolute;inset-inline:0;bottom:-1px;height:2px;background:#e85a17;transform:scaleX(0);transform-origin:left;transition:transform .24s var(--qe-ease-out,cubic-bezier(.23,1,.32,1))}
[dir="rtl"] .hrp-tab::after{transform-origin:right}
.hrp-tab[data-active="true"]::after{transform:scaleX(1)}
.hrp-tab:active{transform:scale(.97)}
@keyframes hrp-saved-pulse{0%{box-shadow:0 0 0 0 rgb(232 90 23/.5)}100%{box-shadow:0 0 0 14px rgb(232 90 23/0)}}
.hrp-saved-pulse{animation:hrp-saved-pulse .55s var(--qe-ease-out,cubic-bezier(.23,1,.32,1)) 1}
@media(prefers-reduced-motion:reduce){
.hrp-pop,.hrp-slide-next{animation:hrp-fade .18s ease both!important;animation-delay:0s!important}
@keyframes hrp-fade{from{opacity:0}to{opacity:1}}
.hrp-peek,.hrp-marquee-track{animation:none!important}
.hrp-caret{animation:none;opacity:1}
.hrp-reveal{opacity:1;transform:none;transition:opacity .18s ease}
.hrp-reveal-diagonal,.hrp-reveal-clip,.hrp-reveal-sweep{clip-path:none!important;opacity:1;transform:none;transition:opacity .18s ease!important}
.hrp-btn::after,.hrp-xfade>svg,.hrp-fan-card,.hrp-expand,.hrp-expand-inner,.hrp-tilt-tag,.hrp-accordion,.hrp-tab,.hrp-tab::after{transition-duration:.01ms!important;transition-delay:0s!important}
.hrp-saved-pulse{animation:none!important}
}
`;

export function SpaceMotionStyles() {
  return <style>{CSS}</style>;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Space Reveal: scroll reveal wrapper (stagger via delay seconds).
 *  Variants are the "uncover" family: rise (default), diagonal
 *  (angled wipe). The observed wrapper stays unclipped so the
 *  IntersectionObserver can see it. */
export function SpaceReveal({
  children,
  delay = 0,
  className = "",
  variant = "rise",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  variant?: "rise" | "diagonal" | "clip" | "sweep";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const variantCls = variant === "rise" ? "hrp-reveal" : `hrp-reveal-${variant}`;
  return (
    <div ref={ref} className={className}>
      <div
        className={`${variantCls} ${shown ? "hrp-in" : ""} h-full`}
        style={{ "--d": `${delay}s` } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}

/** Space useParallax: writes --py (px) from distance to viewport
 *  centre, rAF-throttled; pair with the qe-parallax class. */
export function useSpaceParallax<T extends HTMLElement>(factor = 0.06) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * -factor;
      el.style.setProperty("--py", `${Math.max(-42, Math.min(42, offset)).toFixed(1)}px`);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [factor]);
  return ref;
}

/** Space Bend: pointer-driven perspective tilt (<=4deg), springs flat
 *  on leave. Fine pointers only; touch/reduced-motion stay flat. */
export function SpaceBend({
  children,
  className = "",
  max = 4,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [bending, setBending] = useState(false);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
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
      className={`qe-bend ${className}`}
    >
      {children}
    </div>
  );
}
