/**
 * Space type/rhythm scale, mirrored 1:1 from rafi9i-space theme.css
 * (rf-display/h1/h2/h3/lead/body/small, rf-num-*, rf-section, rf-panel,
 * rf-row, rf-pagepad) as Tailwind arbitrary values, since globals.css
 * only ships the qe- primitives. Column gaps are gap-12, heading-to-
 * content is mt-14, major sub-sections sit mt-16 apart.
 */
export const RF = {
  /** rf-section: 72px → 104px vertical rhythm */
  section: "py-[4.5rem] sm:py-[6.5rem]",
  /** rf-pagepad */
  pagepad: "pb-28 pt-12 sm:pt-16",
  /** rf-focus: narrow task column (48rem) */
  focus: "mx-auto w-full max-w-[48rem] px-4 sm:px-6",
  /** rf-display */
  display:
    "font-display text-[clamp(2.65rem,6.2vw,4.85rem)] font-extrabold leading-none tracking-[-0.025em] rtl:leading-[1.18] rtl:tracking-normal",
  /* rtl:leading/tracking mirror space [dir="rtl"] .rf-h1/h2/h3
     (line-height 1.18, letter-spacing 0); as utilities they must
     sit here to override the leading/tracking utilities above the
     globals base layer. Kufi typeface + font-stretch reset are in
     globals.css. */
  h1: "font-display text-[clamp(2.35rem,4.6vw,3.65rem)] font-extrabold leading-[1.02] tracking-[-0.022em] rtl:leading-[1.18] rtl:tracking-normal",
  h2: "font-display text-[clamp(1.9rem,3.6vw,2.85rem)] font-extrabold leading-[1.05] tracking-[-0.02em] rtl:leading-[1.18] rtl:tracking-normal",
  h3: "font-display text-[1.375rem] font-extrabold leading-[1.22] tracking-[-0.015em] rtl:leading-[1.18] rtl:tracking-normal",
  lead: "text-lg leading-[1.62]",
  body: "text-[0.95rem] leading-[1.66]",
  small: "text-sm leading-[1.6]",
  caption: "text-xs leading-[1.5]",
  numXl: "qe-numeral text-[clamp(3.4rem,5.5vw,4.5rem)] leading-[0.95]",
  numLg: "qe-numeral text-[clamp(2.4rem,4vw,3.25rem)] leading-[0.98]",
  numMd: "qe-numeral text-[1.6rem] leading-none",
  /** rf-panel: one radius, one padding scale, --rf-shadow-panel
      (light/dark values defined in globals.css, from space) */
  panel:
    "rounded-[1.25rem] px-6 py-8 shadow-(--rf-shadow-panel) sm:px-10 sm:py-11 lg:px-12 lg:py-[3.25rem]",
  /** rf-row: ruled rows, one vertical padding */
  row: "py-[1.625rem] sm:py-[1.875rem]",
  /** Space hairline: slate-200 / dark pine-700. */
  hairline: "border-[#bcc7ae] dark:border-[#4f6049]",
  /** Ink panel (space pine-900 / dark pine-900) + on-panel tones.
      Headings on ink need the `!` — globals forces ink h1–h6 in light mode. */
  panelBg: "bg-[#111613] dark:bg-[#1d271e]",
  onPanel: "text-[#f5f6f3] dark:text-[#eef1ea]",
  onPanelHeading: "!text-[#f5f6f3] dark:!text-[#eef1ea]",
  onPanelDim: "text-[#c3cabd]",
  onPanelMuted: "text-[#9aa693]",
  /** rf-btn-std: one height/padding/size; ink primary, orange on ink panels */
  btnStd:
    "qe-btn inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-5 text-center text-[0.9375rem] font-extrabold leading-[1.2] sm:px-7",
  btnInk:
    "bg-[#111613] text-[#f5f6f3] hover:bg-orange-600 dark:bg-[#eef1ea] dark:text-[#0e130f] dark:hover:bg-orange-500 dark:hover:text-[#0e130f]",
  btnOrange: "bg-orange-500 text-[#0b0f0d] hover:bg-orange-400 dark:text-[#0e130f]",
  /** Space SecondaryBtn: slate-300 border, ink on hover. */
  btnOutline:
    "border border-[#7d8a72] bg-transparent text-foreground hover:border-[#111613] dark:border-[#64755a] dark:hover:border-[#eef1ea]",
} as const;
