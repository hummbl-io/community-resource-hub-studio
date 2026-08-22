import { useEffect, useState, useCallback } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { FieldReportLayout, palette, fonts } from '@hummbl/design-system'
import { pubmed, type PubMedRecord } from '@hummbl/integrations'
import { crossref, type CrossrefRecord } from '@hummbl/integrations'
import { openAlex, type OpenAlexRecord } from '@hummbl/integrations'
import { nihReporter, type NihReporterRecord } from '@hummbl/integrations'
import type { IntegrationResult } from '@hummbl/integrations'

const PRESET_QUERIES = [
  'health equity community health worker',
  'social determinants of health Atlanta',
  'hypertension disparities Black women',
  'food insecurity chronic disease',
  'housing instability health outcomes',
]

type SourceKey = 'pubmed' | 'crossref' | 'open-alex' | 'nih-reporter'
interface SourceState<T> { loading: boolean; data?: T[]; provenance?: string; error?: string }

export function PublicationAtlas() {
  const [query, setQuery] = useState('health equity community health worker')
  const [activeQuery, setActiveQuery] = useState(query)
  const [pubmedState, setPubmedState] = useState<SourceState<PubMedRecord>>({ loading: false })
  const [crossrefState, setCrossrefState] = useState<SourceState<CrossrefRecord>>({ loading: false })
  const [openAlexState, setOpenAlexState] = useState<SourceState<OpenAlexRecord>>({ loading: false })
  const [nihState, setNihState] = useState<SourceState<NihReporterRecord>>({ loading: false })
  const [activeSource, setActiveSource] = useState<SourceKey>('pubmed')

  const search = useCallback(async (q: string) => {
    setActiveQuery(q)
    setPubmedState({ loading: true })
    setCrossrefState({ loading: true })
    setOpenAlexState({ loading: true })
    setNihState({ loading: true })

    pubmed.fetch({ q, limit: 15 }).then((r: IntegrationResult<PubMedRecord[]>) => setPubmedState({ loading: false, data: r.data, provenance: r.provenance.source })).catch((e) => setPubmedState({ loading: false, error: e.message }))
    crossref.fetch({ q, limit: 15 }).then((r: IntegrationResult<CrossrefRecord[]>) => setCrossrefState({ loading: false, data: r.data, provenance: r.provenance.source })).catch((e) => setCrossrefState({ loading: false, error: e.message }))
    openAlex.fetch({ q, limit: 15 }).then((r: IntegrationResult<OpenAlexRecord[]>) => setOpenAlexState({ loading: false, data: r.data, provenance: r.provenance.source })).catch((e) => setOpenAlexState({ loading: false, error: e.message }))
    nihReporter.fetch({ q, limit: 15 }).then((r: IntegrationResult<NihReporterRecord[]>) => setNihState({ loading: false, data: r.data, provenance: r.provenance.source })).catch((e) => setNihState({ loading: false, error: e.message }))
  }, [])

  useEffect(() => { search(query) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const sources: { key: SourceKey; label: string; state: SourceState<unknown>; count: number }[] = [
    { key: 'pubmed', label: 'PubMed', state: pubmedState, count: pubmedState.data?.length ?? 0 },
    { key: 'crossref', label: 'Crossref', state: crossrefState, count: crossrefState.data?.length ?? 0 },
    { key: 'open-alex', label: 'OpenAlex', state: openAlexState, count: openAlexState.data?.length ?? 0 },
    { key: 'nih-reporter', label: 'NIH RePORTER', state: nihState, count: nihState.data?.length ?? 0 },
  ]

  return (
    <FieldReportLayout
      reportNumber="231"
      mastheadMeta={`Candidate #231 · tag P · live`}
      navLink={{ to: '/studio', label: '← All instruments' }}
      footerLeft="HUMMBL · Publication & Impact Atlas · Live data"
      footerRight="Candidate #231 · No build authority"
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
              placeholder="Search publications and funded research…"
              className="flex-1 text-sm border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-archi-500"
            />
            <button
              onClick={() => search(query)}
              className="text-sm bg-archi-500 text-white px-4 py-2 rounded hover:bg-archi-600"
            >
              Search
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="text-xs text-gray-400 mr-1">Presets:</span>
            {PRESET_QUERIES.map((q) => (
              <button
                key={q}
                onClick={() => { setQuery(q); search(q) }}
                className={`text-xs px-2 py-1 rounded border ${activeQuery === q ? 'bg-archi-50 border-archi-300 text-archi-700' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Top cited papers chart */}
        {(() => {
          const allCited = [
            ...(crossrefState.data ?? []).map((r) => ({ title: r.title, cited: r.citedByCount, source: 'Crossref' })),
            ...(openAlexState.data ?? []).map((r) => ({ title: r.title, cited: r.citedByCount, source: 'OpenAlex' })),
          ].filter((r) => r.cited > 0).sort((a, b) => b.cited - a.cited).slice(0, 8)
          if (allCited.length === 0) return null
          const chartData = allCited.map((r) => ({
            name: r.title.length > 40 ? r.title.slice(0, 38) + '…' : r.title,
            citations: r.cited,
          }))
          return (
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h2 className="text-sm font-semibold text-gray-900 mb-4">Most-Cited Papers (Crossref + OpenAlex)</h2>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} width={200} />
                  <Tooltip />
                  <Bar dataKey="citations" fill="#0b5394" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )
        })()}

        {/* Source tabs */}
        <div className="flex gap-1 border-b border-gray-200">
          {sources.map((s) => (
            <button
              key={s.key}
              onClick={() => setActiveSource(s.key)}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${activeSource === s.key ? 'border-archi-500 text-archi-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
              {s.label}
              {s.state.loading ? <span className="ml-1.5 text-xs text-gray-400">…</span> : <span className="ml-1.5 text-xs text-gray-400">({s.count})</span>}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="space-y-3">
          {activeSource === 'pubmed' && <PubMedResults state={pubmedState} />}
          {activeSource === 'crossref' && <CrossrefResults state={crossrefState} />}
          {activeSource === 'open-alex' && <OpenAlexResults state={openAlexState} />}
          {activeSource === 'nih-reporter' && <NihResults state={nihState} />}
        </div>

        <footer className="text-xs text-gray-400 pt-4 border-t border-gray-200">
          Four live academic APIs queried in parallel. PubMed via NLM E-utilities, Crossref REST API,
          OpenAlex API, NIH RePORTER v2. Every result carries source provenance.
        </footer>
      </div>
    </FieldReportLayout>
  )
}

function PubMedResults({ state }: { state: SourceState<PubMedRecord> }) {
  if (state.loading) return <Loading />
  if (state.error) return <ErrorBox msg={state.error} />
  if (!state.data?.length) return <Empty />
  return (
    <>
      <ProvenanceBar source={state.provenance} count={state.data.length} />
      {state.data.map((r) => (
        <div key={r.pmid} className="bg-white border border-gray-200 rounded-lg p-4 hover:border-archi-200">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-gray-900">{r.title}</h3>
              <div className="text-xs text-gray-500 mt-1">{r.authors.slice(0, 3).join(', ')}{r.authors.length > 3 ? ' et al.' : ''}</div>
              <div className="text-xs text-gray-400 mt-0.5">{r.journal} · {r.pubDate}</div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded">PMID: {r.pmid}</span>
              {r.doi && <a href={`https://doi.org/${r.doi}`} target="_blank" rel="noreferrer" className="text-[10px] text-archi-500 hover:underline">DOI ↗</a>}
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

function CrossrefResults({ state }: { state: SourceState<CrossrefRecord> }) {
  if (state.loading) return <Loading />
  if (state.error) return <ErrorBox msg={state.error} />
  if (!state.data?.length) return <Empty />
  return (
    <>
      <ProvenanceBar source={state.provenance} count={state.data.length} />
      {state.data.map((r) => (
        <div key={r.doi} className="bg-white border border-gray-200 rounded-lg p-4 hover:border-archi-200">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-gray-900">{r.title}</h3>
              <div className="text-xs text-gray-500 mt-1">{r.authors.slice(0, 3).join(', ')}{r.authors.length > 3 ? ' et al.' : ''}</div>
              <div className="text-xs text-gray-400 mt-0.5">{r.journal} · {r.pubDate}</div>
              {r.abstract && <p className="text-xs text-gray-600 mt-2 line-clamp-2">{r.abstract.slice(0, 200)}…</p>}
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded">Cited: {r.citedByCount}</span>
              {r.doi && <a href={`https://doi.org/${r.doi}`} target="_blank" rel="noreferrer" className="text-[10px] text-archi-500 hover:underline">DOI ↗</a>}
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

function OpenAlexResults({ state }: { state: SourceState<OpenAlexRecord> }) {
  if (state.loading) return <Loading />
  if (state.error) return <ErrorBox msg={state.error} />
  if (!state.data?.length) return <Empty />
  return (
    <>
      <ProvenanceBar source={state.provenance} count={state.data.length} />
      {state.data.map((r) => (
        <div key={r.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:border-archi-200">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-gray-900">{r.title}</h3>
              <div className="text-xs text-gray-500 mt-1">{r.authors.slice(0, 3).join(', ')}{r.authors.length > 3 ? ' et al.' : ''}</div>
              {r.institutions.length > 0 && <div className="text-xs text-gray-400 mt-0.5">{r.institutions.slice(0, 2).join(', ')}</div>}
              <div className="text-xs text-gray-400 mt-0.5">{r.pubDate}</div>
              {r.concepts.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {r.concepts.map((c) => <span key={c} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{c}</span>)}
                </div>
              )}
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded">Cited: {r.citedByCount}</span>
              {r.openAccess && <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded">OA</span>}
              {r.doi && <a href={r.doi} target="_blank" rel="noreferrer" className="text-[10px] text-archi-500 hover:underline">DOI ↗</a>}
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

function NihResults({ state }: { state: SourceState<NihReporterRecord> }) {
  if (state.loading) return <Loading />
  if (state.error) return <ErrorBox msg={state.error} />
  if (!state.data?.length) return <Empty />
  return (
    <>
      <ProvenanceBar source={state.provenance} count={state.data.length} />
      {state.data.map((r) => (
        <div key={r.projectId} className="bg-white border border-gray-200 rounded-lg p-4 hover:border-archi-200">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-gray-900">{r.title}</h3>
              <div className="text-xs text-gray-500 mt-1">PI: {r.piNames.join(', ') || '—'}</div>
              <div className="text-xs text-gray-400 mt-0.5">{r.institution} · {r.state} · FY{r.fiscalYear}</div>
              {r.abstract && <p className="text-xs text-gray-600 mt-2 line-clamp-2">{r.abstract.slice(0, 200)}…</p>}
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded">{r.agency}</span>
              {r.awardAmount > 0 && <span className="text-[10px] font-medium text-gray-700">${r.awardAmount.toLocaleString()}</span>}
              <span className="text-[10px] text-gray-400">{r.projectId}</span>
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

function Loading() { return <div className="text-center py-12 text-sm text-gray-400">Fetching live data…</div> }
function Empty() { return <div className="text-center py-12 text-sm text-gray-400">No results found.</div> }
function ErrorBox({ msg }: { msg: string }) {
  return <div className="text-center py-8 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg">{msg}</div>
}
function ProvenanceBar({ source, count }: { source?: string; count: number }) {
  return (
    <div className="text-xs text-gray-500 flex items-center gap-2">
      <span className="text-green-600">● live</span>
      <span>{count} records from <strong>{source}</strong></span>
    </div>
  )
}
