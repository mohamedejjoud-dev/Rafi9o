# Rafi9i — Exact Muse Space Version (Visual Reference)

Exported 2026-12-17 from the Muse Space `rafi9i` (the version souda
approved on screen). This folder is a **clean, byte-identical copy of that
Space's source** — not a port, not a re-implementation. If you cloned this
repo to match the design, **this folder is the source of truth for how it
must look and behave.** The earlier Next.js port in `rafi9i-web/` was an
adaptation and diverged (e.g. hero trust line clipped under the navbar
pill, Dial missing its stream labels around the circle, stream pills below
the dial instead of on it, spacing/typography drift). Match THIS code.

## What this is — and is not

- **Demo mode, space-local state.** The real Laravel backend runs on
  souda's local XAMPP and is unreachable from the Space, so account,
  assessment answers/results, roadmap progress, saved fields and chat
  persist in one local demo-state row (see `server/src/schema.ts`,
  `server/src/actions.ts`). The UI is badged "Mode Démo".
- **Not connected to Laravel.** No API calls to the real backend, no real
  auth. Rafi chat replies come from Muse model inference
  (`ctx.inference` in `askRafi`), standing in for the real
  OpenRouter-backed agent.
- **It is the visual + interaction reference** for porting into the real
  Next.js frontend (`rafi9i-web/`): Quiet Editorial system (porcelain
  paper, ink, one fox-orange signal; Archivo/Manrope, Noto Kufi/Sans
  Arabic; hairline rules, big numerals, flat surfaces), "The Index"
  full-screen navigation (01–06, chapter-card morph, layered sheets,
  Clair/Sombre segmented control in the drawer, RTL-mirrored), hero Bac
  matcher as a draggable Dial with rubber-band ends, Sticky List +
  Spotlight journey, Orientation Spotlight-expand + Behind-the-Scenes
  peel, Soft Skills Staircase, Resources Tilted fan + expand-in-place
  rows, dashboard roadmap Stacking Cards + Pulse-to-Confirm, Rafi chat
  Stage-the-Focus, FR/EN/AR with full RTL, light/dark themes with
  persisted preference, layout-shaped skeleton loading only at real
  async moments.
- **Explicitly removed — do not re-add:** walking/3D fox companion,
  hoodie-fox hero background illustration, any blue/navy theme, footer
  hover/click scroll-to-top (only the explicit "Haut de page" button
  scrolls up).

## Layout of this export

| Path | What it is |
|---|---|
| `client/src/App.tsx` | The entire UI: all pages (landing, orientation, soft-skills, resources, pricing, about, agent, auth, assessment, results, dashboard), Index navigation, Dial, techniques, motion |
| `client/src/theme.css` | Design system: semantic tokens for both themes, type scale, containers, drawer tokens, skeletons, all component CSS |
| `client/src/catalogs.ts` | Assessment catalogs + demo content (ported from `rafi9i-web` mocks) |
| `client/src/i18n-data.ts` | FR/EN/AR translations (ported from `rafi9i-web` i18n) |
| `client/src/api.ts` | Typed RPC client to the Space server actions |
| `client/src/main.tsx` | React entry (wraps app in the SDK QueryClient) |
| `client/src/scroll-top.ts` | Scroll-to-top helper (explicit button only) |
| `client/src/assets/` | Rafi fox logo/mark/wordmarks (exact brand assets) |
| `client/index.html`, `client/build.mjs`, `client/tsconfig.json` | Client shell + build entry |
| `server/src/actions.ts` | `getState` / `saveState` / `resetState` / `askRafi` demo actions |
| `server/src/schema.ts` + `drizzle/` | Single-row demo-state table + migrations |
| `package.json`, `bun.lock`, `bunfig.toml`, `tsconfig.base.json`, `space.json` | Package/config as in the Space |
| `DATA-PLAN.md` | Full design/decision history of the Space, iteration by iteration |
| `AGENTS.md`, `icon.webp` | Space metadata/icon as shipped |

Excluded on purpose: `node_modules/`, build output (`.space-build/`,
`dist/`, `dist-cvm/`), `app.db` and all database files, caches
(`.tsbuildinfo*`), audit screenshots, logs, `.env`/secrets/credentials,
sync metadata. There are no secrets in this export.

## How to run it

Honest answer: **not standalone as-is.** It is a Muse Space and depends
on the Muse runtime:

- `package.json` pins `@hatch/space-sdk` (and `lucide-react`) via local
  `file:` paths that only exist inside Muse — `bun install` outside
  Muse will not resolve them.
- Server actions use `ctx.db` / `ctx.inference` provided by the Muse
  runtime; there is no standalone server entry point.

Two practical ways to use it:

1. **Port it (the intended path).** Recreate the UI in the real Next.js
   frontend from `client/src/App.tsx` + `theme.css` + `assets/` +
   `catalogs.ts` + `i18n-data.ts`, keeping the Laravel API integrations,
   auth, assessment and dashboard logic. Replace `client/src/api.ts`
   calls with the real API. Match layout, spacing, type sizes, Dial
   labels/positions, drawer behavior, both themes and RTL exactly —
   compare side by side against this code, not from memory.
2. **Preview the UI standalone.** Stub `@hatch/space-sdk/client`
   (`spaceQueryClient`, `createActionClient`) and mock the four actions
   (`getState`/`saveState`/`resetState` over `localStorage`, `askRafi`
   returning a canned reply), swap the `file:` deps for registry versions
   (`lucide-react`, React 19, TanStack Query, Tailwind 4), and serve
   `client/` with Vite or Bun. The UI itself is plain React + Tailwind +
   the CSS in `theme.css`.

## Match checklist (where the previous port drifted)

- Hero: trust line fully visible below the navbar pill, never clipped.
- Dial: stream labels **around the circle** at their stops (not dots
  only, not pills below); drag with rubber-band ends, spring settle,
  tap stops, arrow keys; compat % in the hub.
- Index drawer: adapts to theme (porcelain/ink in light, ink/porcelain
  in dark); Clair/Sombre segmented control fully inside the rail beside
  Langue; switching is immediate everywhere and persists.
- Spacing/typography: use the `rf-shell`/`rf-focus` containers and the
  `rf-display/h1/h2/h3/lead/body/small/caption` scale in `theme.css` —
  no per-page ad-hoc sizes.
- Footer links: normal links only; no hover/click scroll effect.
- No blue anywhere; orange is the only accent; dark mode is warm ink,
  never pure black.

## Binary assets (base64)

The GitHub push route used here accepts UTF-8 text only, so the 5 image
assets are stored base64-encoded with a `.b64` suffix. Restore them exactly:

```bash
cd rafi9i-space
for f in client/src/assets/*.png.b64 icon.webp.b64; do base64 -d "$f" > "${f%.b64}"; done
```

On Windows PowerShell:

```powershell
Get-ChildItem -Recurse -Filter *.b64 | ForEach-Object {
  [IO.File]::WriteAllBytes($_.FullName -replace '\.b64$','', [Convert]::FromBase64String((Get-Content $_.FullName -Raw)))
}
```

Decoded files are byte-identical to the Muse Space originals.
