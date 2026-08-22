import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { palette, fonts, cssVars } from './tokens'

export interface FieldReportLayoutProps {
  /** Report number, e.g. "01". Shown in the masthead. */
  reportNumber?: string
  /** Title shown in the masthead. Defaults to the document <title>. */
  mastheadTitle?: string
  /** Optional subtitle / location line in the masthead. */
  mastheadMeta?: string
  /** Optional right-side nav link in the masthead. */
  navLink?: { to: string; label: string }
  /** The instrument body. */
  children: ReactNode
  /** Footer left text. */
  footerLeft?: string
  /** Footer right text. */
  footerRight?: string
  /** Use the wider max-w-6xl container for data-viz instruments. */
  wide?: boolean
}

/**
 * The shared chrome for every HUMMBL field-report instrument.
 * Paper background, ink text, hairline masthead and footer, CSS vars injected.
 * This is what makes 14+ prototypes feel like one publication.
 */
export function FieldReportLayout({
  reportNumber,
  mastheadTitle = 'HUMMBL',
  mastheadMeta,
  navLink,
  children,
  footerLeft = 'HUMMBL · Built for ARCHI · Not a product',
  footerRight,
  wide = false,
}: FieldReportLayoutProps) {
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: palette.paper,
        color: palette.ink,
        fontFamily: fonts.body,
        // Inject tokens so any child (including non-Tailwind) can use them
        ['--h-vars' as string]: cssVars,
        ...cssVarStyle(cssVars),
      }}
    >
      <header
        className="sticky top-0 z-20 border-b-2"
        style={{ borderColor: palette.ink, backgroundColor: palette.paper }}
      >
        <div className="max-w-4xl mx-auto px-5 py-3 flex items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-3 min-w-0">
            {reportNumber && (
              <span
                className="text-[10px] font-bold tracking-[0.2em] uppercase shrink-0"
                style={{ fontFamily: fonts.mono, color: palette.burden }}
              >
                HUMMBL · Field Report {reportNumber}
              </span>
            )}
            {!reportNumber && (
              <span
                className="text-[10px] font-bold tracking-[0.2em] uppercase shrink-0"
                style={{ fontFamily: fonts.mono, color: palette.burden }}
              >
                {mastheadTitle}
              </span>
            )}
            {mastheadMeta && (
              <span
                className="text-[10px] hidden sm:inline"
                style={{ fontFamily: fonts.mono, color: palette.inkMuted }}
              >
                {mastheadMeta}
              </span>
            )}
          </div>
          {navLink && (
            <Link
              to={navLink.to}
              className="text-[11px] shrink-0 underline-offset-2 hover:underline"
              style={{ color: palette.inkMuted }}
            >
              {navLink.label}
            </Link>
          )}
        </div>
      </header>

      <main className={`flex-1 w-full mx-auto px-5 ${wide ? 'max-w-6xl' : 'max-w-4xl'}`}>{children}</main>

      <footer
        className="border-t-2"
        style={{ borderColor: palette.ink, backgroundColor: palette.paper }}
      >
        <div className={`mx-auto px-5 py-6 flex items-baseline justify-between gap-4 flex-wrap ${wide ? 'max-w-6xl' : 'max-w-4xl'}`}>
          <span
            className="text-[10px] tracking-[0.15em] uppercase"
            style={{ fontFamily: fonts.mono, color: palette.inkMuted }}
          >
            {footerLeft}
          </span>
          {footerRight && (
            <span
              className="text-[10px]"
              style={{ fontFamily: fonts.mono, color: palette.inkFaint }}
            >
              {footerRight}
            </span>
          )}
        </div>
      </footer>
    </div>
  )
}

// Convert the raw CSS var string into a style object React can apply.
// Each line is `--h-foo: #bar;` → { '--h-foo': '#bar' }
function cssVarStyle(vars: string): Record<string, string> {
  const out: Record<string, string> = {}
  vars
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .forEach((line) => {
      const m = line.match(/^([\w-]+):\s*(.+?);?$/)
      if (m) out[m[1]] = m[2]
    })
  return out
}
