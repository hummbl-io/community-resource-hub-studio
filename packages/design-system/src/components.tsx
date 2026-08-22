import type { ReactNode } from 'react'
import { palette, fonts } from './tokens'

/**
 * A bordered section with optional figure label and title.
 * The hairline rule between sections is the field-report signature.
 */
export function Section({
  figureLabel,
  title,
  children,
  last = false,
}: {
  figureLabel?: string
  title?: ReactNode
  children: ReactNode
  last?: boolean
}) {
  return (
    <section className="py-12" style={{ borderBottom: last ? 'none' : `1px solid ${palette.rule}` }}>
      {figureLabel && (
        <p
          className="text-xs tracking-[0.15em] uppercase mb-2"
          style={{ fontFamily: fonts.mono, color: palette.inkMuted }}
        >
          {figureLabel}
        </p>
      )}
      {title && (
        <h2
          className="text-2xl sm:text-3xl tracking-tight mb-8"
          style={{ fontFamily: fonts.display, fontWeight: 600 }}
        >
          {title}
        </h2>
      )}
      {children}
    </section>
  )
}

/**
 * The title block at the top of an instrument — eyebrow + display headline + lede.
 */
export function TitleBlock({
  eyebrow,
  headline,
  lede,
}: {
  eyebrow: string
  headline: ReactNode
  lede?: ReactNode
}) {
  return (
    <div className="pt-12 pb-8" style={{ borderBottom: `1px solid ${palette.rule}` }}>
      <p
        className="text-xs tracking-[0.15em] uppercase mb-4"
        style={{ fontFamily: fonts.mono, color: palette.inkMuted }}
      >
        {eyebrow}
      </p>
      <h1
        className="text-5xl sm:text-6xl leading-[0.95] tracking-tight"
        style={{ fontFamily: fonts.display, fontWeight: 600, fontVariationSettings: '"opsz" 144' }}
      >
        {headline}
      </h1>
      {lede && (
        <p
          className="text-lg sm:text-xl mt-6 leading-relaxed max-w-2xl"
          style={{ fontFamily: fonts.display, fontWeight: 400, color: palette.inkBody }}
        >
          {lede}
        </p>
      )}
    </div>
  )
}

/**
 * A big number with a label — the field-report stat.
 * Use for the gut-punch finding.
 */
export function DataCallout({
  label,
  value,
  sub,
  tone = 'ink',
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  tone?: 'ink' | 'burden' | 'invert'
}) {
  const color =
    tone === 'burden' ? palette.burden : tone === 'invert' ? palette.invert : palette.ink
  return (
    <div
      className="p-5 rounded-lg border"
      style={{ backgroundColor: `${palette.card}99`, borderColor: palette.rule }}
    >
      <div
        className="text-[10px] tracking-[0.15em] uppercase"
        style={{ fontFamily: fonts.mono, color: palette.inkMuted }}
      >
        {label}
      </div>
      <div
        className="text-4xl font-bold mt-1"
        style={{ fontFamily: fonts.mono, color }}
      >
        {value}
      </div>
      {sub && (
        <p className="text-xs mt-2 leading-relaxed" style={{ color: palette.inkMuted }}>
          {sub}
        </p>
      )}
    </div>
  )
}

/**
 * Source citation — the italic mono line at the bottom of a finding.
 * Provenance is what separates a field report from a pitch deck.
 */
export function SourceCite({ children }: { children: ReactNode }) {
  return (
    <p
      className="text-[10px] italic mt-4"
      style={{ fontFamily: fonts.mono, color: palette.inkFaint }}
    >
      Source: {children}
    </p>
  )
}

/**
 * A burden-bearer badge — colored chip showing who bears the work.
 */
export function BurdenBadge({
  actor,
  label,
}: {
  actor: keyof typeof palette.actor
  label?: string
}) {
  const color = palette.actor[actor]
  const text = label ?? actor.charAt(0).toUpperCase() + actor.slice(1)
  return (
    <span
      className="text-[10px] px-2 py-0.5 rounded-full border"
      style={{
        color,
        borderColor: `${color}44`,
        backgroundColor: `${color}14`,
        fontFamily: fonts.mono,
      }}
    >
      {text}
    </span>
  )
}

/**
 * A dark inset callout — for the precedent / the key insight.
 * The one place we use the dark surface.
 */
export function DarkCallout({ children, source }: { children: ReactNode; source?: string }) {
  return (
    <div
      className="rounded-lg p-6 sm:p-8"
      style={{ backgroundColor: palette.ink, color: palette.paper }}
    >
      <div
        className="text-lg leading-relaxed"
        style={{ fontFamily: fonts.display, fontWeight: 400 }}
      >
        {children}
      </div>
      {source && (
        <p
          className="text-[10px] italic mt-4"
          style={{ fontFamily: fonts.mono, color: palette.inkFaint }}
        >
          Source: {source}
        </p>
      )}
    </div>
  )
}

/**
 * A "what this is / is not" two-column — the honest framing.
 */
export function IsIsNot({
  is,
  isNot,
}: {
  is: string[]
  isNot: string[]
}) {
  return (
    <div className="grid sm:grid-cols-2 gap-8">
      <div>
        <h3
          className="text-sm font-bold tracking-[0.1em] uppercase mb-3"
          style={{ fontFamily: fonts.mono, color: palette.invert }}
        >
          What this is
        </h3>
        <ul className="space-y-2 text-sm leading-relaxed" style={{ color: palette.inkBody }}>
          {is.map((item, i) => (
            <li key={i}>• {item}</li>
          ))}
        </ul>
      </div>
      <div>
        <h3
          className="text-sm font-bold tracking-[0.1em] uppercase mb-3"
          style={{ fontFamily: fonts.mono, color: palette.burden }}
        >
          What this is not
        </h3>
        <ul className="space-y-2 text-sm leading-relaxed" style={{ color: palette.inkBody }}>
          {isNot.map((item, i) => (
            <li key={i}>• {item}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
