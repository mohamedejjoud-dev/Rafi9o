// Scroll-to-top that targets the elements that actually scroll. Inside the
// Muse shell an ancestor element scrolls, not the window — and more than
// one nested scroller can hold offset at once — so candidates are
// collected from the trigger element's ancestors (plus the shell root)
// and each one is native-smooth-scrolled back to zero, window included.

function scrollCandidates(from?: Element | null): HTMLElement[] {
  const candidates: HTMLElement[] = [];
  const add = (el: Element | null | undefined) => {
    if (el instanceof HTMLElement && !candidates.includes(el)) candidates.push(el);
  };
  add(document.scrollingElement);
  add(document.querySelector(".hatch-space-root"));
  let anc: Element | null = from ?? null;
  while (anc && anc !== document.body) {
    add(anc);
    anc = anc.parentElement;
  }
  add(document.body);
  add(document.documentElement);
  return candidates.filter((c) => c.scrollHeight - c.clientHeight >= 40 || c.scrollTop > 0);
}

let running = false;
let cancelCurrent: (() => void) | null = null;

/**
 * Smoothly scrolls every real scroller back to the top. Returns false
 * without doing anything when already near the top or while a previous
 * run is still animating (no retriggering). Any wheel, touch or key
 * input from the visitor cancels the animation gracefully, leaving
 * control with them; normal clicks are never prevented.
 */
export function smoothScrollToTop(from?: Element | null): boolean {
  if (running) return false;
  const targets = scrollCandidates(from).filter((el) => el.scrollTop > 0);
  const distance = Math.max(
    window.scrollY,
    ...targets.map((el) => el.scrollTop),
    0,
  );
  if (distance < 24) return false;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
  for (const el of targets) el.scrollTo({ top: 0, behavior });
  window.scrollTo({ top: 0, behavior });
  if (reduced) return true;

  running = true;
  const duration = Math.min(1600, Math.max(700, distance * 0.25));
  let done = false;
  const cleanup = () => {
    window.clearTimeout(timer);
    window.removeEventListener("wheel", cancel);
    window.removeEventListener("touchstart", cancel);
    window.removeEventListener("keydown", cancel);
    running = false;
    if (cancelCurrent === cancel) cancelCurrent = null;
  };
  const cancel = () => {
    if (done) return;
    done = true;
    // Freeze any native smooth scroll where it currently is.
    for (const el of targets) el.scrollTo({ top: el.scrollTop, behavior: "auto" });
    window.scrollTo({ top: window.scrollY, behavior: "auto" });
    cleanup();
  };
  const timer = window.setTimeout(() => {
    done = true;
    cleanup();
  }, duration);
  cancelCurrent = cancel;
  window.addEventListener("wheel", cancel, { passive: true });
  window.addEventListener("touchstart", cancel, { passive: true });
  window.addEventListener("keydown", cancel);
  return true;
}

/** Instant jump to the top of every real scroller (route changes). */
export function instantScrollToTop(from?: Element | null): void {
  cancelCurrent?.();
  for (const el of scrollCandidates(from)) {
    const prev = el.style.scrollBehavior;
    el.style.scrollBehavior = "auto";
    el.scrollTop = 0;
    el.style.scrollBehavior = prev;
  }
  window.scrollTo({ top: 0, behavior: "auto" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}
