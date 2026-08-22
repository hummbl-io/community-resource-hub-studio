// HUMMBL Field Report design tokens.
// One source of truth for the palette, typography, and spacing
// used across every instrument in the toolkit.
//
// Aesthetic: editorial field report — ProPublica / Partners In Health impact report.
// Not a SaaS product. Not healthcare-blue. Paper, ink, oxblood, olive.

export const palette = {
  // Surfaces
  paper: '#F5F1EA',        // warm paper background
  paperDim: '#EDE7DB',     // slightly darker paper for inset sections
  card: '#FFFFFF',         // white card on paper
  rule: '#D6D0C4',         // hairline rule between sections
  ruleSoft: '#E7E2D6',     // softer rule within sections

  // Ink
  ink: '#1C1917',          // primary text / dark surface
  inkBody: '#44403C',      // body text
  inkMuted: '#78716C',     // muted labels / captions
  inkFaint: '#A8A29E',     // faint metadata / sources

  // Accents
  burden: '#991B1B',       // oxblood — friction, resident burden, the problem
  burdenDim: '#7F1D1D',    // darker oxblood for hover/active
  invert: '#4D7C0F',       // olive — the inverted goal, the solution direction
  invertDim: '#3F6212',    // darker olive
  gold: '#FCD34D',         // gold accent on dark surfaces (the precedent callout)

  // Actor colors — who bears the burden
  actor: {
    resident: '#991B1B',   // oxblood
    chw: '#1E40AF',        // deep blue
    provider: '#6B21A8',   // purple
    cbo: '#92400E',        // amber-brown
    system: '#4D7C0F',     // olive
  },
} as const

export const fonts = {
  display: '"Fraunces", Georgia, serif',     // headlines, thesis statements
  body: '"DM Sans", system-ui, sans-serif',  // body, UI
  mono: '"JetBrains Mono", "SF Mono", monospace', // data, numbers, labels, sources
} as const

export const fontWeights = {
  displayRegular: 400,
  displayMedium: 500,
  displaySemibold: 600,
  displayBold: 700,
  bodyRegular: 400,
  bodyMedium: 500,
  bodySemibold: 600,
  bodyBold: 700,
  monoMedium: 500,
  monoSemibold: 600,
} as const

// CSS custom properties — injected by FieldReportLayout so every instrument
// gets the tokens without importing Tailwind.
export const cssVars = `
  --h-paper: ${palette.paper};
  --h-paper-dim: ${palette.paperDim};
  --h-card: ${palette.card};
  --h-rule: ${palette.rule};
  --h-rule-soft: ${palette.ruleSoft};
  --h-ink: ${palette.ink};
  --h-ink-body: ${palette.inkBody};
  --h-ink-muted: ${palette.inkMuted};
  --h-ink-faint: ${palette.inkFaint};
  --h-burden: ${palette.burden};
  --h-burden-dim: ${palette.burdenDim};
  --h-invert: ${palette.invert};
  --h-invert-dim: ${palette.invertDim};
  --h-gold: ${palette.gold};
  --h-actor-resident: ${palette.actor.resident};
  --h-actor-chw: ${palette.actor.chw};
  --h-actor-provider: ${palette.actor.provider};
  --h-actor-cbo: ${palette.actor.cbo};
  --h-actor-system: ${palette.actor.system};
  --h-font-display: ${fonts.display};
  --h-font-body: ${fonts.body};
  --h-font-mono: ${fonts.mono};
`

export type ActorKey = keyof typeof palette.actor
