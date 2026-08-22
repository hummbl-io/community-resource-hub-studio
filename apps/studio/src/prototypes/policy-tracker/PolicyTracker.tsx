import { useEffect, useState, useCallback } from 'react'
import { FieldReportLayout, palette, fonts } from '@hummbl/design-system'
import { federalRegister, type FederalRegisterRecord } from '@hummbl/integrations'
import type { IntegrationResult } from '@hummbl/integrations'

const PRESET_QUERIES = [
  'health equity medicaid community health',
  'housing assistance low income',
  'environmental justice air quality',
  'food nutrition SNAP WIC',
  'mental health behavioral health',
]

const TYPE_COLORS: Record<string, string> = {
  'Rule': 'bg-red-50 text-red-700',
  'Proposed Rule': 'bg-orange-50 text-orange-700',
  'Notice': 'bg-blue-50 text-blue-700',
  'Executive Order': 'bg-purple-50 text-purple-700',
  'Presidential Document': 'bg-purple-50 text-purple-700',
}

interface SourceState<T> { loading: boolean; data?: T[]; provenance?: string; error?: string }

export function PolicyTracker() {
  const [query, setQuery] = useState('health equity medicaid community health')
  const [activeQuery, setActiveQuery] = useState(query)
  const [fedRegState, setFedRegState] = useState<SourceState<FederalRegisterRecord>>({ loading: false })

  const search = useCallback(async (q: string) => {
    setActiveQuery(q)
    setFedRegState({ loading: true })
    federalRegister.fetch({ q, limit: 25 }).then((r: IntegrationResult<FederalRegisterRecord[]>) => setFedRegState({ loading: false, data: r.data, provenance: r.provenance.source })).catch((e) => setFedRegState({ loading: false, error: e.message }))
  }, [])

  useEffect(() => { search(query) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const typeCounts = fedRegState.data?.reduce((acc, r) => { acc[r.type] = (acc[r.type] ?? 0) + 1; return acc }, {} as Record<string, number>) ?? {}

  return (
    <FieldReportLayout
      reportNumber="133"
      mastheadMeta={`Candidate #133 · tag P · live`}
      navLink={{ to: '/studio', label: '← All instruments' }}
      footerLeft="HUMMBL · Health Equity Policy Tracker · Live data"
      footerRight="Candidate #133 · No build authority"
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
              placeholder="Search federal policy documents…"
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

        {/* Summary */}
        {fedRegState.data && (
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="text-green-600">● live</span>
            <span>{fedRegState.data.length} documents from <strong>{fedRegState.provenance}</strong></span>
            <span className="text-gray-300">|</span>
            {Object.entries(typeCounts).map(([type, count]) => (
              <span key={type} className={`px-2 py-0.5 rounded ${TYPE_COLORS[type] ?? 'bg-gray-100 text-gray-600'}`}>{type}: {count}</span>
            ))}
          </div>
        )}

        {/* Results */}
        {fedRegState.loading ? (
          <div className="text-center py-12 text-sm text-gray-400">Fetching live data from Federal Register…</div>
        ) : fedRegState.error ? (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-3">{fedRegState.error}</div>
        ) : (
          <div className="space-y-2">
            {fedRegState.data?.map((d) => (
              <div key={d.documentNumber} className="bg-white border border-gray-200 rounded-lg p-4 hover:border-archi-200">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] px-2 py-0.5 rounded ${TYPE_COLORS[d.type] ?? 'bg-gray-100 text-gray-600'}`}>{d.type}</span>
                      <span className="text-[10px] text-gray-400">{d.publicationDate}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-gray-900">{d.title}</h3>
                    <div className="text-xs text-gray-500 mt-0.5">{d.agency}</div>
                    {d.abstract && <p className="text-xs text-gray-600 mt-2 line-clamp-2">{d.abstract.slice(0, 250)}…</p>}
                  </div>
                  <a href={d.htmlUrl} target="_blank" rel="noreferrer" className="text-xs text-archi-500 hover:underline whitespace-nowrap">View ↗</a>
                </div>
              </div>
            ))}
          </div>
        )}

        <footer className="text-xs text-gray-400 pt-4 border-t border-gray-200">
          Live data from the Federal Register API (NARA). Every document links to its official source.
          Congress.gov and LegiScan integration available when API keys are configured.
        </footer>
      </div>
    </FieldReportLayout>
  )
}
