import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { buildCoverageMatrix } from './coverage'
import { PROTOTYPES } from './manifests'
import { INTEGRATIONS_BY_ID } from '@hummbl/integrations'
import {
  FieldReportLayout,
  TitleBlock,
  Section,
  DataCallout,
  SourceCite,
  palette,
  fonts,
} from '@hummbl/design-system'

const LANE_LABELS: Record<number, string> = {
  1: 'Immediate gift to Aviva',
  2: 'Public-data demonstration',
  3: 'Institutional ARCHI opportunity',
  4: 'Long-term HUMMBL–ARCHI platform',
}

const STATUS_DOT: Record<string, string> = {
  flagship: palette.burden,
  live: palette.invert,
  shell: palette.inkFaint,
  stub: palette.inkFaint,
}

export function IndexPage() {
  const { byDomain, totals, orphans } = useMemo(() => buildCoverageMatrix(), [])
  const coveragePct = totals.integrations
    ? Math.round((totals.covered / totals.integrations) * 100)
    : 0
  const wiredPct = totals.integrations
    ? Math.round((totals.wired / totals.integrations) * 100)
    : 0
  const liveCount = PROTOTYPES.filter((p) => p.status === 'flagship' || p.status === 'live').length
  const shellCount = PROTOTYPES.filter((p) => p.status === 'shell' || p.status === 'stub').length

  return (
    <FieldReportLayout
      mastheadTitle="HUMMBL · Prototype Studio"
      mastheadMeta="Metro Atlanta · 14 instruments"
      navLink={{ to: '/', label: '← Friction Map' }}
      footerLeft="HUMMBL · Prototype Studio · Not a product"
      footerRight="founder-mode#1844 · 240-candidate map · Intake 2026-08-06"
    >
      <TitleBlock
        eyebrow="The instrument inventory"
        headline={
          <>
            Candidate Prototype<br />
            <span style={{ color: palette.burden, fontStyle: 'italic' }}>Suite</span>
          </>
        }
        lede={
          <>
            14 instruments collectively exercising every integration surface implied across the
            240-candidate map. Seven fetch <strong>live data from 12 public APIs</strong> — no keys required.
            Each is a diagnostic or coordination tool for the SDOH referral network fragmentation problem.
          </>
        }
      />

      {/* The numbers */}
      <Section figureLabel="At a glance">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <DataCallout label="Integration coverage" value={`${coveragePct}%`} sub={`${totals.covered}/${totals.integrations} surfaces`} />
          <DataCallout label="Live-wired" value={`${wiredPct}%`} sub={`${totals.wired}/${totals.integrations} fetch implemented`} tone="invert" />
          <DataCallout label="Domains" value={`${totals.domainsFullyCovered}/${totals.domains}`} sub="fully covered" />
          <DataCallout label="Instruments" value={PROTOTYPES.length} sub={`${liveCount} live · ${shellCount} shell`} />
        </div>
        {orphans.length > 0 && (
          <p className="text-sm mt-4" style={{ color: palette.burden }}>
            ⚠ {orphans.length} integration(s) registered but not covered by any instrument: {orphans.join(', ')}
          </p>
        )}
      </Section>

      {/* The instruments by lane */}
      <Section figureLabel="Fig. 01 — Instruments by convergence lane">
        <div className="space-y-8">
          {[1, 2, 3, 4].map((lane) => {
            const laneProtos = PROTOTYPES.filter((p) => p.lane === lane)
            if (laneProtos.length === 0) return null
            return (
              <div key={lane}>
                <p
                  className="text-xs tracking-[0.15em] uppercase mb-3"
                  style={{ fontFamily: fonts.mono, color: palette.inkMuted }}
                >
                  Lane {lane} · {LANE_LABELS[lane]}
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {laneProtos.map((p) => (
                    <Link
                      key={p.slug}
                      to={`/archi/${p.slug}`}
                      className="block p-4 rounded-lg border transition hover:shadow-md"
                      style={{
                        backgroundColor: `${palette.card}99`,
                        borderColor: p.status === 'flagship' || p.status === 'live' ? `${palette.invert}66` : palette.rule,
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm" style={{ color: palette.ink }}>
                          {p.name}
                        </span>
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded uppercase"
                          style={{
                            fontFamily: fonts.mono,
                            color: STATUS_DOT[p.status],
                            backgroundColor: `${STATUS_DOT[p.status]}14`,
                          }}
                        >
                          {p.status === 'flagship' || p.status === 'live' ? '● live' : p.status}
                        </span>
                      </div>
                      <div className="text-[11px] mb-2" style={{ fontFamily: fonts.mono, color: palette.inkFaint }}>
                        #{p.sourceCandidate} · tag {p.tag}
                      </div>
                      <p className="text-xs leading-snug" style={{ color: palette.inkBody }}>
                        {p.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {p.integrationIds.map((id) => {
                          const integ = INTEGRATIONS_BY_ID[id]
                          const isWired = integ && !integ.fetch.toString().includes('NotWiredError')
                          return (
                            <span
                              key={id}
                              className="text-[10px] px-1.5 py-0.5 rounded"
                              style={{
                                fontFamily: fonts.mono,
                                color: isWired ? palette.invert : palette.inkMuted,
                                backgroundColor: isWired ? `${palette.invert}14` : `${palette.inkFaint}14`,
                              }}
                            >
                              {isWired ? '● ' : ''}{integ?.name ?? id}
                            </span>
                          )
                        })}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </Section>

      {/* The coverage matrix */}
      <Section figureLabel="Fig. 02 — Integration coverage matrix">
        <p className="text-xs mb-6 leading-relaxed" style={{ color: palette.inkMuted }}>
          Every external system the suite talks to, grouped by domain. ✓ = covered by an instrument; ● = fetch is live-wired.
        </p>
        <div className="space-y-3">
          {byDomain.map((d) => (
            <div key={d.domain} className="rounded-lg overflow-hidden border" style={{ borderColor: palette.rule }}>
              <div
                className="px-4 py-2 flex items-center justify-between border-b"
                style={{ backgroundColor: palette.paperDim, borderColor: palette.rule }}
              >
                <div className="text-sm font-semibold" style={{ color: palette.ink }}>
                  <span style={{ color: palette.burden, marginRight: 8 }}>{d.domain}.</span> {d.label}
                </div>
                <div className="text-xs" style={{ fontFamily: fonts.mono, color: palette.inkMuted }}>
                  {d.coveredCount}/{d.totalCount} covered · {d.wiredCount} live
                </div>
              </div>
              <table className="w-full text-xs">
                <tbody>
                  {d.integrations.map((c) => (
                    <tr key={c.integrationId} style={{ borderBottom: `1px solid ${palette.ruleSoft}` }}>
                      <td className="px-4 py-1.5" style={{ color: palette.inkBody }}>{c.integrationName}</td>
                      <td className="px-2 py-1.5 w-32" style={{ color: palette.inkFaint }}>
                        {c.coveredBy.length > 0 ? (
                          <span style={{ color: palette.invert }}>✓ {c.coveredBy.length} instrument{c.coveredBy.length > 1 ? 's' : ''}</span>
                        ) : (
                          <span style={{ color: palette.burden }}>uncovered</span>
                        )}
                      </td>
                      <td className="px-2 py-1.5 w-16" style={{ color: palette.inkFaint }}>
                        {c.isStubbed ? <span>registered</span> : <span style={{ color: palette.invert }}>● live</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </Section>

      {/* Methodology */}
      <Section last>
        <h3
          className="text-xs tracking-[0.15em] uppercase mb-4"
          style={{ fontFamily: fonts.mono, color: palette.inkMuted }}
        >
          Methodology
        </h3>
        <div className="text-xs space-y-2 leading-relaxed max-w-2xl" style={{ color: palette.inkMuted }}>
          <p>
            The 240-candidate divergence map (founder-mode#1844) identified every plausible instrument for ARCHI's mission.
            14 were selected for prototyping to achieve 100% integration coverage across 15 domains.
            Seven are live-wired to public APIs; seven are shells that demonstrate integration wiring without live data.
          </p>
          <p>
            No build or partnership authority exists. These are candidates, not claims. The friction map (Field Report 01) is the signature instrument;
            the rest are supporting diagnostics and coordination tools.
          </p>
        </div>
        <SourceCite>founder-mode#1844 · ARCHI 240-candidate divergence map · Intake 2026-08-06</SourceCite>
      </Section>
    </FieldReportLayout>
  )
}
