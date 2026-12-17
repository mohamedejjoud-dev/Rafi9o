# Data Plan

## Context provenance
- `Build Rafi9i as a Muse space here so I can see and click it` (verbatim request)
- Parent handoff: source of truth is the user's real frontend cloned at `~/workspace/rafi9o/rafi9i-web` (github.com/mohamedejjoud-dev/Rafi9o, commit f9bad9e); Laravel backend runs on user's local XAMPP and is unreachable, so API flows must be self-contained with clearly separated local/demo data.
- Inspected source: routes (landing, orientation, soft-skills, resources, pricing, about, agent, auth login/register, assessment basic/advanced, results, dashboard with orientation/roadmap/soft-skills/progress/saved/settings), fox-orange palette (#F88541) + ink neutrals, warm dark mode, FR/EN/AR i18n with RTL for Arabic, Figtree/Noto Sans/Noto Sans Arabic fonts, Rafi fox logo assets in `public/images/`.

## Tested sources
### User's cloned Rafi9i frontend (local files)
**Used by**: entire client UI (copy, design tokens, page structure, stream matcher data, translations subset)
**Test command**: `ls ~/workspace/rafi9o/rafi9i-web/src/app` + reading Hero.tsx, PublicNavbar.tsx, globals.css, i18n.tsx
**Sample output**: Hero headline keys `hero.title.lead` = "On va y arriver. Avec" + Rafi; Bac streams SM/PC/SVT/Éco/Lettres with compat 94/81/88/72/65 and schools CPGE/UM6P/ENSIAS etc.; nav Orientation/Soft skills/Ressources/Tarifs/À propos/Rafi IA
**Processing**: Recreate faithfully in React SPA with client-side routing; copy logo PNGs into `client/src/assets/`; port FR/EN/AR strings for the recreated surfaces from `src/lib/i18n.tsx` and `src/lib/translations/*`.

## Long-term data behavior
- **Refresh policy**: none; no external data. Demo state (account, assessment answers/results, roadmap checks, saved schools, chat) persists in the artifact DB via actions, clearly labeled demo/local since the Laravel backend is unreachable.
- **Growth**: single demo profile state row (JSON) updated by user actions.
- **Ordering**: fixed content order mirroring the real app.
- **Time semantics**: none beyond created/updated instants.

## Rejected approaches
- **Tried**: running/porting the Next.js app wholesale
  **Why rejected**: artifact runtime is a Vite-style React SPA + server actions; Next.js SSR/API routes don't fit. Recreate the experience instead, preserving design/copy.
- **Tried**: calling the Laravel API
  **Why rejected**: it runs on the user's local XAMPP, unreachable from the space.

## Redesign (2026-12-16)
- Full creative redesign "Rafi's Trail" at user request: deep pine + warm sand + fox amber + gold palette, Bricolage Grotesque display type (Noto Kufi Arabic for AR headings), Moroccan arch silhouettes, faint zellige lattice, dotted paw-trails, fox mascot as sticker/peeking guide across hero, auth, assessment (paw-print progress), results, dashboard, chat, FAB and footer ghost wordmark. All pages redesigned; all functionality, i18n (FR/EN/AR RTL), light/dark and demo state preserved. No new external sources (Google Fonts only, as before).

## Redesign v2 (2026-12-16, user rejected "Rafi's Trail")
- Editorial wayfinding system: porcelain paper, ink, one fox-orange signal; Archivo display + Manrope body (Noto Kufi/Sans Arabic); hairline rules, big type, flat surfaces, no shadows/arches/zellige/paw-trails/marquee tilt/ghost word. Landing restructured: quiet hero with matcher as instrument panel, ruled school strip, numbered editorial columns, numbered step rows, light product preview, ink CTA. PageShell is an editorial ruled header. All functionality, i18n RTL, light/dark preserved. No new external sources (Google Fonts only).

## Redesign v3 (2026-12-16, critical audit + navigation innovation)
- Kept Quiet Editorial foundation; replaced the crowded horizontal navbar with "The Index": minimal bar (logo, account link, Menu trigger with morphing glyph) opening a full-screen ink drawer — numbered destinations (01–06) in huge Archivo, account/language/theme/demo rail, Esc + focus management, RTL-mirrored. Choosing a destination morphs the ink into a chapter card (fox + destination name) that lifts away; non-drawer navigation uses the same orange/ink layered sheets rising from the bottom. Reduced motion: instant.
- Noise cut: hero matcher unboxed (open instrument), pillars/steps given distinct grammars (offset columns vs ink timeline), product preview as ruled specimen rows, pricing as ruled column + ink panel, inner pages share numbered editorial headers with one-line intros, card grids replaced by ruled index rows (orientation, soft skills, resources, results, dashboard), auth underline fields + quiet ink panel, assessment lettered option rows, agent chat centered without the feature aside, dashboard ruled text tabs + stat strip, footer giant wordmark. No new external sources.

## Visual quality pass (2026-12-16, alignment/balance audit)
- Systemic causes found: repeated ad-hoc containers (7xl shell vs centered 5xl/3xl content), per-page heading/numeral/button sizes with instance overrides, section spacing varying (mt-12/14/16/20, row py-6/7/8/10), staggered middle columns breaking rule baselines, uneven wrapping matcher chips, pricing columns whose headers/prices/descriptions sat at different heights.
- Fix: one design system in theme.css — `rf-shell` (80rem + 16/24/32px gutter) and `rf-focus` (48rem) containers, `rf-section` rhythm, type scale (`rf-display/h1/h2/h3/lead/body/small/caption`), three numeral steps, `rf-btn-std` single button size, `rf-panel` single ink-panel radius/padding, `rf-row` single ruled-row padding, 3rem column gaps, mt-14 heading-to-content / mt-16 sub-sections. Hero, footer and Index on a 12-column grid; SectionHeading title/description on a 7/5 baseline grid; PageShell header rule spans the shell so title and content share one edge; matcher schools as ruled rows; pricing header/price baselines aligned; offsets removed. No new external sources.

## Fox journey companion (2026-12-16)
- User-supplied turnaround sheet `workspace/user/media_library/image/image-25a70f16.png` (8 poses, same realistic red fox) segmented at build time: background removed by border flood-fill with white-fringe decontamination; side-profile pose split into articulated layers (tail, 4 two-segment legs — far-front cloned/darkened from near-front since it is occluded in the photo — body, head, ear) saved under `client/src/assets/fox-*.png`, plus front and three-quarter poses for glances. No external sources; identity is the user's exact fox pixels.
- Companion walks a reserved bottom lane (frosted bar on mobile, hairline track on desktop; page bottom padding reserves it, FAB lifted clear on mobile). Gait: lateral-sequence quadruped walk driven by scroll velocity/direction, position mapped to scroll progress, turn via scaleX through three-quarter glance, section-stop reactions via IntersectionObserver, idle ear-twitch/tail-wag/sniff/look-around/glance, click opens Rafi chat, hidden on agent/auth/assessment, prefers-reduced-motion = no gait. No redesign of sections/layouts/colors/typography.

## Fox gait fix + footer hover scroll (2026-12-16)
- User feedback: fox looked almost static. Root cause: gait amplitude scaled with scroll speed (speed/780) and tiny phase advance, so normal scrolling produced ~5° leg swing. Fix in `fox-companion.tsx`: full-amplitude lateral-sequence walk whenever moving (speed drives cadence, not stride), stance/swing leg poses with paw plant/push-off/lift/fold, phase advanced by distance travelled over stride length (no skating, cadence capped), stronger body bob/roll, head counter-motion, ear flop, tail swing, contact-shadow press, far-side legs dimmed + translateZ depth, smooth start/stop/turn blends. Identity preserved (same segmented layers); no generic GLB substituted.
- Footer: hovering footer buttons/links (fine pointer only, 280ms intent delay) smooth-scrolls the real scrolling ancestor to top via new `client/src/scroll-top.ts` (retrigger guard, cancels on wheel/touch/key/pointer, reduced-motion instant, clicks unaffected). Touch equivalent: explicit "Back to top" button in footer bottom bar. Fox walks back during auto-scroll via existing scroll coupling. No new external sources.

## Creative techniques pass (2026-12-16)
- Techniques selected by section purpose from the user's two references (not attached to the edit; named in request), Quiet Editorial + The Index + fox + footer hover preserved. No new external sources or dependencies.
- Dial + Rubber Band + Hick: hero Bac matcher is now a rotary dial (drag with resistance past the ends, spring-overshoot settle, tap stops, arrow keys; compat % in the hub).
- Spotlight + Expand the Same Element: Orientation fields light up/expand in place while the rest recede (hover/focus/tap), with favorite save pulse; pillars and pricing columns spotlight on hover/focus.
- Behind the Scenes: Orientation "Derrière le score" — three stacked sheets (answers → rules → score) peeled with an accessible slider (clip-path).
- Staircase: Soft Skills sorted ascending as steps (indent + bar encode level), tap a step to expand reason + weekly action. Also fixed blank skill text (catalog fields are reason/action, not whyItMatters/weeklyAction).
- Sticky List: home journey — sticky heading/fox/progress, three tall steps light up one at a time (IntersectionObserver).
- Tilted Cards + Expand: Resources type filter is a tilted fan (straightens when chosen); rows expand in place to description/progress/start, tilted type tag.
- Stacking Cards + Pulse to Confirm + Fitts: dashboard roadmap steps stick and pile with slight tilt; completion is two-tap pulse-to-confirm with a 56px target; next step badged.
- Stage the Focus + Crossfade Icons with Blur + Doherty: Rafi chat chrome recedes and a glow stages the conversation while composing/pending; user message appears optimistically before the reply; send/theme/eye/search icons crossfade through blur.
- Fitts + Hick + Pulse: assessment options recede once chosen/at max selections with a visible choice budget; sticky thumb-zone action bar, Next pulses when answered.
- Reduced motion: all new transitions/animations neutralized; spotlight/stage dimming disabled.

## Fox companion removed (2026-12-16)
- User request: "remove the 3d fox". Deleted `client/src/fox-companion.tsx` and its 14 segmented layer assets (`client/src/assets/fox-*.png`), removed the lane/track/frosted-bar CSS and the reserved `body` bottom padding from theme.css, restored the FAB to normal `bottom-safe-offset-6` on all widths. Static mascot/logo imagery (rafi9i-mark/wordmark in hero, Index chapter card, chat avatar, FAB) kept. Everything else unchanged, including footer hover scroll-to-top.

## Cinematic hero background (2026-12-16)
- User-supplied exact illustration `workspace/user/media_library/image/78c6f893-e3b7-47da-a0b8-86bc14d5e9f4.webp` (1344×756 WebP, hoodie fox left opening a glass human head right, glowing education elements) copied byte-for-byte (md5-verified) to `client/src/assets/rafi9i-hero.webp`; not recreated, redesigned, or altered.
- Homepage hero: dark navy cinematic stage in both themes, `background-size: cover`, fox left / open mind right; desktop headline+CTA anchored lower-left over a navy gradient, tablet/mobile show the full composition as a poster band with copy below on navy (no side cropping of either subject). Dial matcher continues beneath on deep navy; hero fades into the page ground. Image preloaded from the hero.

## Visual correction: navy/orange palette (2026-12-16)
- User-supplied exact palette supersedes porcelain/ink + warm-ink dark: primary orange #F58235, deep navy #071B33, secondary blue #123B5A, light background #F7F9FC, white #FFFFFF. Token scales in theme.css rebuilt on blue-grey neutrals (pine = navy steps, sand = white/light, slate = blue-grey text/borders, stone = text on navy, sage/gold folded into blue/orange); no random colors, semantic red kept only for errors/reset.
- Computed contrast: light navy text 16.4:1, secondary 7.4, muted 4.7, orange text #B8540F 4.6, functional border 3.4, navy-on-orange CTA 6.7, orange-on-navy 6.7. Dark ladder ground #071B33 → surface #0C2745 → panel #123B5A → elevated #1E4E73; text 15.9:1, dim 10.4, muted 7.3, functional border #4276A3 3.6.
- Hero overlay lightened (left .84→.66, bottom .94→.80) so the exact illustration reads clearly; navbar more opaque white/navy over hero; orange CTA = #F58235 with navy text; cards/panels/FAB get one subtle navy shadow; primary buttons navy→secondary-blue hover. All techniques, footer hover, i18n RTL, functionality preserved. No new external sources.

## Blue theme removed — original palette restored (2026-12-16)
- User request: remove the blue color theme, restore the original Rafi9i palette/styling, keep orange branding, no redesign/layout/functionality changes, preserve everything else. The navy/orange palette correction above had already been reverted in the token scales (porcelain/ink/orange light, warm-ink dark); the remaining blue styling was the hero stage/matcher: navy ground/gradients/overlays (#041426/#06203c/#04182e), blue-tinted hero/matcher text, and the navy Dial hub.
- All blue styling removed: hero shade/ground now original ink (#111613), hero copy neutral porcelain/stone with orange accent and orange CTA, Dial matcher and dial restored to the original porcelain ground (warm ink in dark) with ink/slate text, hairline borders and orange signal; navy fade deleted. The user's exact hero illustration and composition are preserved as previously requested; layout order, copy, Dial behavior, and all functionality unchanged. No new external sources.

## Hero illustration recolored warm — blue atmosphere removed (2026-12-16)
- User request supersedes the earlier "exact image byte-for-byte" instruction for color only: keep the original illustration/composition/elements and the fox's natural orange-white fur, but replace its dominant dark-blue atmosphere with the warm Rafi9i palette (warm orange, deep charcoal/warm dark neutrals, soft golden light, cream/warm-beige highlights); no random colors, no layout redesign, preserve all design language and functionality.
- Method: selective HSV color grade of the user-supplied source `workspace/user/media_library/image/78c6f893-e3b7-47da-a0b8-86bc14d5e9f4.webp` (1344×756). Blue/cyan/violet hues (feathered 130°–298°, saturation-weighted) remapped by brightness — shadows to warm charcoal, mids to bronze, highlights to soft gold — preserving luminance/detail; orange fur hues untouched; navy hoodie warmed to charcoal with orange drawstrings kept; golden light trail/constellations enhanced to gold. Blue-dominant pixels 77.2% → 0.0%. Result written to `client/src/assets/rafi9i-hero.webp` (same dimensions/composition). No new external sources.

## Theme system audit + skeleton loading (2026-12-16)
- Screenshot root cause: `rf-stack` color-stack sheets are pseudo-elements with negative z-index; on the Premium pricing card and Results top-field panel the class sat ON the ink panel itself, so the pale sand sheet painted over the panel background → white feature text on pale sage (invisible), low-contrast "Pay via WhatsApp". Fixed by wrapping both panels (wrapper pattern already used by CTA/auth/about/peel); also fixed dark-green check icon on ink results panel (1.97:1 → sage 7.91:1).
- Centralized semantic token layer in theme.css (`--rf-bg/surface/panel/on-panel/text/text-2/muted/placeholder/border/border-strong/accent/accent-text/on-accent/input-bg/skeleton/shadow-*`) for two intentionally designed themes: light off-white/white/ink/orange; dark deep warm-charcoal ladder (#0e130f→#18201a→#1d271e→#263126), soft-white type, orange accents, no blue. All component hexes in theme.css and App.tsx eliminated — colors resolve through tokens or the pinned Tailwind scales (dark remaps aligned, stone/sage explicit). Computed contrast: primary 16.86 light / 16.45 dark, muted 5.57/8.75, placeholder 4.62/6.11, accent text 5.03/8.72, functional borders 3.37/3.06, on-panel dim 10.89/9.19. Elegant token shadows on panels/cards/FAB.
- Theme switching: persisted (localStorage `rafi_theme` + server state, system preference first visit), immediate everywhere, 350ms cross-fade via `.rf-theming` (reduced-motion exempt).
- Overlaps: CTA band, About panel and Results Premium panel foxes moved in-flow beside copy (bleed off bottom edge, headline column always clear); Auth fox shrunk with reserved inline-end copy space; FAB gets float shadow/ring and token label.
- Skeleton loading: `.rf-skeleton` shimmer (RTL-mirrored, reduced-motion static) from theme tokens; layout-shaped `HomeSkeleton` shown only while the initial demo-state fetch is in flight (hero/dial/strip/columns shapes, footer/FAB held until loaded), chat reply pending shows a reply-shaped skeleton bubble with thinking fox. No fake/permanent skeletons: assessment/results/dashboard data is local/instant, auth keeps its submit spinner. No new external sources.

## Footer click/hover effect removed (2026-12-17)
- User request (footer screenshot): remove the click effect on the footer buttons. Removed the hover-triggered automatic smooth scroll-to-top on footer links/buttons (Produit/Informations groups + footer logo) and suppressed the same-route scroll-to-top for footer navigation via a `noScroll` option on `go()`. Footer links now behave normally: plain hover underline/color, click only navigates. The explicit "Haut de page / Back to top" button keeps its smooth scroll. Everything else preserved.

## Drawer theme switching (2026-12-17)
- User screenshot: Index drawer open in dark, theme toggle clipped at rail edge with overlapping "Mode clair" tooltip. Fix: drawer now has per-theme identity tokens (`--dr-*` in theme.css: porcelain/ink in light, ink/porcelain in dark) so the drawer itself adapts when switching; all drawer surfaces (nav rows, rail, buttons, logo wordmark) read them. Theme control in the rail is now a labeled segmented control (Sun Clair / Moon Sombre, 44px targets, aria-pressed) matching the Langue selector, fully inside the rail with wrap on small widths; native title tooltip removed from ThemeSwitch. Switching updates the whole app immediately and persists via existing localStorage/state. No new sources.
