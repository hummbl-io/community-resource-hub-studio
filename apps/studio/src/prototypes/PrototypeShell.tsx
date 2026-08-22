import { Link } from 'react-router-dom'
import { useState } from 'react'
import type { PrototypeManifest } from './manifests'
import { INTEGRATIONS_BY_ID, NotWiredError } from '@hummbl/integrations'
import {
  FieldReportLayout,
  Section,
  palette,
  fonts,
} from '@hummbl/design-system'

export function PrototypeShell({ manifest }: { manifest: PrototypeManifest }) {
  const [results, setResults] = useState<Record<string, { loading?: boolean; error?: string; data?: unknown; provenance?: unknown }>>({})
  const integrations = manifest.integrationIds.map((id) => INTEGRATIONS_BY_ID[id]).filter(Boolean)

  async function probe(integrationId: string) {
    setResults((r) => ({ ...r, [integrationId]: { loading: true } }))
    try {
      const integration = INTEGRATIONS_BY_ID[integrationId]
      const result = await integration.fetch({})
      setResults((r) => ({ ...r, [integrationId]: { data: result.data, provenance: result.provenance } }))
    } catch (e) {
      const msg = e instanceof NotWiredError
        ? 'Registered but not yet wired to its live source.'
        : e instanceof Error ? e.message : String(e)
      setResults((r) => ({ ...r, [integrationId]: { error: msg } }))
    }
  }

  return (
    <FieldReportLayout
      reportNumber={String(manifest.sourceCandidate).padStart(2, '0')}
      mastheadMeta={`Candidate #${manifest.sourceCandidate} · tag ${manifest.tag}`}
      navLink={{ to: '/studio', label: '← All instruments' }}
      footerLeft={`HUMMBL · ${manifest.name} · Shell prototype`}
      footerRight={`Candidate #${manifest.sourceCandidate} · ${manifest.tag} · No build authority`}
    >
      {/* Title */}
      <div className="pt-12 pb-8" style={{ borderBottom: `1px solid ${palette.rule}` }}>
        <p
          className="text-xs tracking-[0.15em] uppercase mb-4"
          style={{ fontFamily: fonts.mono, color: palette.inkMuted }}
        >
          Shell instrument — integration wiring is the asset
        </p>
        <h1
          className="text-4xl sm:text-5xl leading-[0.95] tracking-tight"
          style={{ fontFamily: fonts.display, fontWeight: 600, fontVariationSettings: '"opsz" 144' }}
        >
          {manifest.name}
        </h1>
        <p
          className="text-base sm:text-lg mt-4 leading-relaxed max-w-2xl"
          style={{ fontFamily: fonts.display, fontWeight: 400, color: palette.inkBody }}
        >
          {manifest.description}
        </p>
      </div>

      {/* Integrations exercised */}
      <Section figureLabel="Integration surfaces exercised">
        <p className="text-xs mb-6 leading-relaxed" style={{ color: palette.inkMuted }}>
          This shell demonstrates wiring to the listed external systems. Probe each to test the connection.
          The UI is intentionally minimal — the integration wiring is the asset, not the visualization.
        </p>
        <div className="space-y-2">
          {integrations.map((i) => {
            const r = results[i.id]
            return (
              <div
                key={i.id}
                className="border rounded-lg p-4"
                style={{ borderColor: palette.rule, backgroundColor: `${palette.card}99` }}
              >
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold" style={{ color: palette.ink }}>{i.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: palette.inkMuted }}>{i.description}</div>
                    <div className="text-[10px] mt-1" style={{ fontFamily: fonts.mono, color: palette.inkFaint }}>
                      {i.license} · <a href={i.homeUrl} target="_blank" rel="noreferrer" style={{ color: palette.burden }}>docs ↗</a>
                    </div>
                  </div>
                  <button
                    onClick={() => probe(i.id)}
                    disabled={r?.loading}
                    className="text-xs px-3 py-1.5 rounded font-medium shrink-0 disabled:opacity-50"
                    style={{
                      fontFamily: fonts.mono,
                      backgroundColor: palette.ink,
                      color: palette.paper,
                    }}
                  >
                    {r?.loading ? 'fetching…' : 'probe'}
                  </button>
                </div>
                {r?.error && (
                  <div
                    className="mt-2 text-xs rounded px-2 py-1"
                    style={{ color: palette.burden, backgroundColor: `${palette.burden}14`, border: `1px solid ${palette.burden}44` }}
                  >
                    {r.error}
                  </div>
                )}
                {r?.data ? (
                  <div
                    className="mt-2 text-xs rounded px-2 py-1"
                    style={{ color: palette.invert, backgroundColor: `${palette.invert}14` }}
                  >
                    ✓ returned {(Array.isArray(r.data) ? r.data.length : 1) + ' record' + (Array.isArray(r.data) && r.data.length !== 1 ? 's' : '')}
                    {r.provenance && typeof r.provenance === 'object' && 'source' in (r.provenance as Record<string, unknown>) ? (
                      <> · source: {String((r.provenance as Record<string, unknown>).source)}</>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </Section>

      {/* What this is */}
      <Section last>
        <div className="grid sm:grid-cols-2 gap-8">
          <div>
            <h3
              className="text-sm font-bold tracking-[0.1em] uppercase mb-3"
              style={{ fontFamily: fonts.mono, color: palette.invert }}
            >
              What this is
            </h3>
            <ul className="space-y-2 text-sm leading-relaxed" style={{ color: palette.inkBody }}>
              <li>• A wiring demonstration — the integration surfaces are connected and testable</li>
              <li>• Candidate #{manifest.sourceCandidate} from the 240-candidate map</li>
              <li>• Lane {manifest.lane} · tag {manifest.tag}</li>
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
              <li>• A finished UI — the visualization is intentionally minimal</li>
              <li>• A product. No build or partnership authority exists.</li>
              <li>• Live data — most integrations are registered but not yet wired to their source</li>
            </ul>
          </div>
        </div>
        <p className="text-xs mt-6" style={{ color: palette.inkMuted }}>
          The flagship instruments show the full-depth pattern:{' '}
          <Link to="/archi/health-explorer" style={{ color: palette.burden }}>Health Explorer</Link> ·{' '}
          <Link to="/" style={{ color: palette.burden }}>Friction Map</Link>
        </p>
      </Section>
    </FieldReportLayout>
  )
}
