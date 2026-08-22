import { useEffect, useState, useCallback } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { FieldReportLayout, palette, fonts } from '@hummbl/design-system'
import { grantsGov, type GrantsGovRecord } from '@hummbl/integrations'
import { nihReporter, type NihReporterRecord } from '@hummbl/integrations'
import type { IntegrationResult } from '@hummbl/integrations'

const PRESET_QUERIES = [
  'community health worker',
  'health equity',
  'social determinants of health',
  'hypertension prevention',
  'food security nutrition',
]

interface SourceState<T> { loading: boolean; data?: T[]; provenance?: string; error?: string }

export function FundingRadar() {
  const [query, setQuery] = useState('community health worker')
  const [activeQuery, setActiveQuery] = useState(query)
  const [grantsState, setGrantsState] = useState<SourceState<GrantsGovRecord>>({ loading: false })
  const [nihState, setNihState] = useState<SourceState<NihReporterRecord>>({ loading: false })

  const search = useCallback(async (q: string) => {
    setActiveQuery(q)
    setGrantsState({ loading: true })
    setNihState({ loading: true })
    grantsGov.fetch({ q, limit: 20 }).then((r: IntegrationResult<GrantsGovRecord[]>) => setGrantsState({ loading: false, data: r.data, provenance: r.provenance.source })).catch((e) => setGrantsState({ loading: false, error: e.message }))
    nihReporter.fetch({ q, limit: 20 }).then((r: IntegrationResult<NihReporterRecord[]>) => setNihState({ loading: false, data: r.data, provenance: r.provenance.source })).catch((e) => setNihState({ loading: false, error: e.message }))
  }, [])

  useEffect(() => { search(query) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const totalOpportunities = (grantsState.data?.length ?? 0) + (nihState.data?.length ?? 0)
  const totalFunding = [...(nihState.data ?? [])].reduce((sum, r) => sum + (r.awardAmount ?? 0), 0)

  return (
    <FieldReportLayout
      reportNumber="85"
      mastheadMeta={`Candidate #85 · tag P · live`}
      navLink={{ to: '/studio', label: '← All instruments' }}
      footerLeft="HUMMBL · Funding Opportunity Radar · Live data"
      footerRight="Candidate #85 · No build authority"
      wide
    >
      <div className="py-8 space-y-6">
        {/* Search bar */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && search(query)}
              placeholder="Search funding opportunities…"
              className="flex-1 text-sm border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-archi-500"
            />
            <button onClick={() => search(query)} className="text-sm bg-archi-500 text-white px-4 py-2 rounded hover:bg-archi-600">Search</button>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="text-xs text-gray-400 mr-1">Presets:</span>
            {PRESET_QUERIES.map((q) => (
              <button key={q} onClick={() => { setQuery(q); search(q) }}
                className={`text-xs px-2 py-1 rounded border ${activeQuery === q ? 'bg-archi-50 border-archi-300 text-archi-700' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4">
          <Stat label="Open opportunities" value={grantsState.data?.length?.toString() ?? '…'} sub="from Grants.gov" />
          <Stat label="Active NIH awards" value={nihState.data?.length?.toString() ?? '…'} sub="from NIH RePORTER" />
          <Stat label="Total NIH funding" value={totalFunding > 0 ? `$${(totalFunding / 1000000).toFixed(1)}M` : '…'} sub="across matched awards" />
        </div>

        {/* Grants.gov results */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-sm font-semibold text-gray-900">Open Grant Opportunities</h2>
            <span className="text-xs text-gray-400">Grants.gov · live</span>
            {grantsState.loading && <span className="text-xs text-gray-400">fetching…</span>}
          </div>
          {grantsState.error ? (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-3">{grantsState.error}</div>
          ) : grantsState.data?.length ? (
            <div className="space-y-2">
              {grantsState.data.map((g) => (
                <div key={g.id} className="bg-white border border-gray-200 rounded-lg p-3 hover:border-archi-200">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900">{g.title}</h3>
                      <div className="text-xs text-gray-500 mt-0.5">{g.agency}</div>
                    </div>
                    <div className="text-right">
                      {g.fundingCeiling && g.fundingCeiling > 0 && (
                        <div className="text-sm font-semibold text-green-700">${(g.fundingCeiling / 1000).toFixed(0)}K</div>
                      )}
                      <div className="text-[10px] text-gray-400">closes {g.closeDate}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : !grantsState.loading ? <div className="text-sm text-gray-400">No open opportunities found.</div> : null}
        </section>

        {/* NIH RePORTER results */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-sm font-semibold text-gray-900">Active NIH-Funded Research</h2>
            <span className="text-xs text-gray-400">NIH RePORTER · live</span>
            {nihState.loading && <span className="text-xs text-gray-400">fetching…</span>}
          </div>
          {nihState.error ? (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-3">{nihState.error}</div>
          ) : nihState.data?.length ? (
            <>
              {/* NIH funding by institution chart */}
              {(() => {
                const byInstitution = nihState.data
                  .filter((r) => r.awardAmount > 0)
                  .reduce((acc, r) => {
                    const key = r.institution ?? 'Unknown'
                    acc[key] = (acc[key] ?? 0) + r.awardAmount
                    return acc
                  }, {} as Record<string, number>)
                const chartData = Object.entries(byInstitution)
                  .map(([name, amount]) => ({ name: name.length > 25 ? name.slice(0, 23) + '…' : name, amount }))
                  .sort((a, b) => b.amount - a.amount)
                  .slice(0, 8)
                if (chartData.length === 0) return null
                return (
                  <div className="mb-4 bg-gray-50 rounded-lg p-3">
                    <div className="text-xs text-gray-500 mb-2">NIH funding by institution (top {chartData.length})</div>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={chartData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`} />
                        <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={140} />
                        <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
                        <Bar dataKey="amount" fill="#0b5394" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )
              })()}
              <div className="space-y-2">
              {nihState.data.map((r) => (
                <div key={r.projectId} className="bg-white border border-gray-200 rounded-lg p-3 hover:border-archi-200">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900">{r.title}</h3>
                      <div className="text-xs text-gray-500 mt-0.5">PI: {r.piNames.join(', ') || '—'} · {r.institution}, {r.state}</div>
                      {r.abstract && <p className="text-xs text-gray-600 mt-1 line-clamp-2">{r.abstract.slice(0, 180)}…</p>}
                    </div>
                    <div className="text-right">
                      {r.awardAmount > 0 && <div className="text-sm font-semibold text-archi-700">${(r.awardAmount / 1000).toFixed(0)}K</div>}
                      <div className="text-[10px] text-gray-400">FY{r.fiscalYear}</div>
                      <div className="text-[10px] text-gray-400">{r.agency}</div>
                    </div>
                  </div>
                </div>
              ))}
              </div>
            </>
          ) : !nihState.loading ? <div className="text-sm text-gray-400">No active awards found.</div> : null}
        </section>

        <footer className="text-xs text-gray-400 pt-4 border-t border-gray-200">
          Two live federal funding APIs. Grants.gov for open opportunities, NIH RePORTER for active awards.
          Every result carries source provenance and fetched-at timestamp.
        </footer>
      </div>
    </FieldReportLayout>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="text-xs text-gray-500 uppercase tracking-wider">{label}</div>
      <div className="text-2xl font-bold text-gray-900 mt-1">{value}</div>
      <div className="text-xs text-gray-400 mt-1">{sub}</div>
    </div>
  )
}
