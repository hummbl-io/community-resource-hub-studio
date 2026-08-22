import { useEffect, useState, useCallback } from 'react'
import { FieldReportLayout, palette, fonts } from '@hummbl/design-system'
import { propublica990, type ProPublicaRecord } from '@hummbl/integrations'
import { npiRegistry, type NpiRecord } from '@hummbl/integrations'
import type { IntegrationResult } from '@hummbl/integrations'

const PRESET_QUERIES = [
  'community health',
  'mental health',
  'food bank',
  'housing shelter',
  'youth services',
]

interface SourceState<T> { loading: boolean; data?: T[]; provenance?: string; error?: string }

export function PartnerMap() {
  const [query, setQuery] = useState('community health')
  const [activeQuery, setActiveQuery] = useState(query)
  const [propublicaState, setPropublicaState] = useState<SourceState<ProPublicaRecord>>({ loading: false })
  const [npiState, setNpiState] = useState<SourceState<NpiRecord>>({ loading: false })
  const [activeTab, setActiveTab] = useState<'nonprofits' | 'providers'>('nonprofits')

  const search = useCallback(async (q: string) => {
    setActiveQuery(q)
    setPropublicaState({ loading: true })
    setNpiState({ loading: true })
    propublica990.fetch({ q, state: 'GA', limit: 25 }).then((r: IntegrationResult<ProPublicaRecord[]>) => setPropublicaState({ loading: false, data: r.data, provenance: r.provenance.source })).catch((e) => setPropublicaState({ loading: false, error: e.message }))
    npiRegistry.fetch({ city: 'Atlanta', state: 'GA', taxonomy: q.split(' ')[0], limit: 20 }).then((r: IntegrationResult<NpiRecord[]>) => setNpiState({ loading: false, data: r.data, provenance: r.provenance.source })).catch((e) => setNpiState({ loading: false, error: e.message }))
  }, [])

  useEffect(() => { search(query) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <FieldReportLayout
      reportNumber="13"
      mastheadMeta={`Candidate #13 · tag P · live`}
      navLink={{ to: '/studio', label: '← All instruments' }}
      footerLeft="HUMMBL · Interactive Partner Ecosystem Map · Live data"
      footerRight="Candidate #13 · No build authority"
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
              placeholder="Search organizations and providers…"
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

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-200">
          <button onClick={() => setActiveTab('nonprofits')}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${activeTab === 'nonprofits' ? 'border-archi-500 text-archi-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            Nonprofits (GA) {propublicaState.loading ? '…' : `(${propublicaState.data?.length ?? 0})`}
          </button>
          <button onClick={() => setActiveTab('providers')}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${activeTab === 'providers' ? 'border-archi-500 text-archi-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            Healthcare Providers (Atlanta) {npiState.loading ? '…' : `(${npiState.data?.length ?? 0})`}
          </button>
        </div>

        {/* Results */}
        {activeTab === 'nonprofits' && (
          <NonprofitResults state={propublicaState} />
        )}
        {activeTab === 'providers' && (
          <ProviderResults state={npiState} />
        )}

        <footer className="text-xs text-gray-400 pt-4 border-t border-gray-200">
          Two live organizational data APIs. ProPublica Nonprofit Explorer for IRS-registered nonprofits
          in Georgia, CMS NPI Registry for healthcare providers in Atlanta. Every record carries EIN or NPI
          and links to its source.
        </footer>
      </div>
    </FieldReportLayout>
  )
}

function NonprofitResults({ state }: { state: SourceState<ProPublicaRecord> }) {
  if (state.loading) return <div className="text-center py-12 text-sm text-gray-400">Fetching live data from ProPublica…</div>
  if (state.error) return <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-3">{state.error}</div>
  if (!state.data?.length) return <div className="text-center py-12 text-sm text-gray-400">No nonprofits found.</div>
  return (
    <>
      <div className="text-xs text-gray-500 flex items-center gap-2">
        <span className="text-green-600">● live</span>
        <span>{state.data.length} Georgia nonprofits from <strong>{state.provenance}</strong></span>
      </div>
      <div className="space-y-2">
        {state.data.map((o) => (
          <div key={o.ein} className="bg-white border border-gray-200 rounded-lg p-3 hover:border-archi-200">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-900">{o.name}</h3>
                <div className="text-xs text-gray-500 mt-0.5">{o.city}, {o.state}</div>
                {o.nteeDesc && <div className="text-xs text-gray-400 mt-0.5">{o.nteeDesc} ({o.nteeCode})</div>}
              </div>
              <div className="text-right">
                <div className="text-[10px] text-gray-400">EIN: {o.ein}</div>
                {o.assets !== undefined && o.assets > 0 && <div className="text-xs text-gray-600 mt-0.5">Assets: ${(o.assets / 1000).toFixed(0)}K</div>}
                {o.income !== undefined && o.income > 0 && <div className="text-xs text-gray-600">Income: ${(o.income / 1000).toFixed(0)}K</div>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

function ProviderResults({ state }: { state: SourceState<NpiRecord> }) {
  if (state.loading) return <div className="text-center py-12 text-sm text-gray-400">Fetching live data from NPI Registry…</div>
  if (state.error) return <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-3">{state.error}</div>
  if (!state.data?.length) return <div className="text-center py-12 text-sm text-gray-400">No providers found. Try a different taxonomy term.</div>
  return (
    <>
      <div className="text-xs text-gray-500 flex items-center gap-2">
        <span className="text-green-600">● live</span>
        <span>{state.data.length} Atlanta providers from <strong>{state.provenance}</strong></span>
      </div>
      <div className="space-y-2">
        {state.data.map((p) => (
          <div key={p.npi} className="bg-white border border-gray-200 rounded-lg p-3 hover:border-archi-200">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-900">{p.name} {p.credential}</h3>
                <div className="text-xs text-gray-500 mt-0.5">{p.taxonomy}</div>
                <div className="text-xs text-gray-400 mt-0.5">{p.address}</div>
                {p.phone && <div className="text-xs text-gray-400">{p.phone}</div>}
              </div>
              <div className="text-right">
                <div className="text-[10px] text-gray-400">NPI: {p.npi}</div>
                <div className="text-[10px] text-gray-400 mt-0.5">Since {p.enumerationDate?.slice(0, 4)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
