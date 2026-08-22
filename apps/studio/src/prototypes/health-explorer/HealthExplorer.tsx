import { useEffect, useMemo, useState } from 'react'
import { MapContainer, GeoJSON, TileLayer, CircleMarker } from 'react-leaflet'
import { BarChart, Bar, XAxis, YAxis, Tooltip as RTooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { FieldReportLayout, palette, fonts } from '@hummbl/design-system'
import { censusAcs, type AcsRecord } from '@hummbl/integrations'
import { cdcPlaces, type PlacesRecord } from '@hummbl/integrations'
import { countyHealthRankings, type ChrRecord } from '@hummbl/integrations'
import { gaDphOasis, type OasisRecord } from '@hummbl/integrations'
import { censusTiger, type TigerBoundary } from '@hummbl/integrations'
import type { IntegrationResult } from '@hummbl/integrations'

const METRO_COUNTIES = [
  { fips: '13063', name: 'Clayton', lat: 33.29, lon: -84.36 },
  { fips: '13067', name: 'Cobb', lat: 33.90, lon: -84.57 },
  { fips: '13089', name: 'DeKalb', lat: 33.77, lon: -84.30 },
  { fips: '13121', name: 'Fulton', lat: 33.79, lon: -84.46 },
  { fips: '13135', name: 'Gwinnett', lat: 33.96, lon: -84.03 },
]

interface Indicator {
  id: string
  label: string
  unit: string
  source: 'cdc-places' | 'census-acs'
  isSynthetic: boolean
  extract: (row: Record<string, unknown>) => number | undefined
  matcher?: (r: PlacesRecord) => boolean
}

const PLACES_HYPERTENSION = (r: PlacesRecord) => r.measureId === 'BPHIGH'
const PLACES_DIABETES = (r: PlacesRecord) => r.measureId === 'DIABETES'
const PLACES_OBESITY = (r: PlacesRecord) => r.measureId === 'OBESITY'
const PLACES_SMOKING = (r: PlacesRecord) => r.measureId === 'CSMOKING'
const PLACES_INSURANCE = (r: PlacesRecord) => r.measureId === 'ACCESS2'

const INDICATORS: Indicator[] = [
  { id: 'hypertension', label: 'High Blood Pressure prevalence', unit: '%', source: 'cdc-places', isSynthetic: false, matcher: PLACES_HYPERTENSION, extract: (r) => (r.value as number) ?? undefined },
  { id: 'diabetes', label: 'Diabetes prevalence', unit: '%', source: 'cdc-places', isSynthetic: false, matcher: PLACES_DIABETES, extract: (r) => (r.value as number) ?? undefined },
  { id: 'obesity', label: 'Adult Obesity', unit: '%', source: 'cdc-places', isSynthetic: false, matcher: PLACES_OBESITY, extract: (r) => (r.value as number) ?? undefined },
  { id: 'smoking', label: 'Adult Smoking', unit: '%', source: 'cdc-places', isSynthetic: false, matcher: PLACES_SMOKING, extract: (r) => (r.value as number) ?? undefined },
  { id: 'uninsured_places', label: 'Uninsured (under 65)', unit: '%', source: 'cdc-places', isSynthetic: false, matcher: PLACES_INSURANCE, extract: (r) => (r.value as number) ?? undefined },
  { id: 'poverty', label: 'Poverty rate', unit: '%', source: 'census-acs', isSynthetic: true, extract: (r) => (r.povertyRate as number) ?? undefined },
  { id: 'medianIncome', label: 'Median household income', unit: '$', source: 'census-acs', isSynthetic: true, extract: (r) => (r.medianHouseholdIncome as number) ?? undefined },
  { id: 'housingBurden', label: 'Housing cost burden (≥30%)', unit: '%', source: 'census-acs', isSynthetic: true, extract: (r) => (r.housingBurden as number) ?? undefined },
  { id: 'population', label: 'Total population', unit: '', source: 'census-acs', isSynthetic: true, extract: (r) => (r.totalPopulation as number) ?? undefined },
]

export function HealthExplorer() {
  const [indicatorId, setIndicatorId] = useState('hypertension')
  const [acs, setAcs] = useState<IntegrationResult<AcsRecord[]> | null>(null)
  const [places, setPlaces] = useState<IntegrationResult<PlacesRecord[]> | null>(null)
  const [chr, setChr] = useState<IntegrationResult<ChrRecord[]> | null>(null)
  const [oasis, setOasis] = useState<IntegrationResult<OasisRecord[]> | null>(null)
  const [tiger, setTiger] = useState<IntegrationResult<TigerBoundary[]> | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    let cancelled = false
    async function load() {
      const fips = METRO_COUNTIES.map((c) => c.fips).join(',')
      const tasks: [string, Promise<unknown>][] = [
        ['census-acs', censusAcs.fetch({ for: `county:${fips}`, state: '13' })],
        ['cdc-places', cdcPlaces.fetch({ geo: 'county', fips })],
        ['county-health-rankings', countyHealthRankings.fetch({ state: 'GA', fips })],
        ['ga-dph-oasis', gaDphOasis.fetch({ county: 'all' })],
        ['census-tiger', censusTiger.fetch({ geo: 'county', state: '13' })],
      ]
      for (const [id, p] of tasks) {
        try {
          const r = (await p) as IntegrationResult<unknown[]>
          if (cancelled) return
          if (id === 'census-acs') setAcs(r as IntegrationResult<AcsRecord[]>)
          if (id === 'cdc-places') setPlaces(r as IntegrationResult<PlacesRecord[]>)
          if (id === 'county-health-rankings') setChr(r as IntegrationResult<ChrRecord[]>)
          if (id === 'ga-dph-oasis') setOasis(r as IntegrationResult<OasisRecord[]>)
          if (id === 'census-tiger') setTiger(r as IntegrationResult<TigerBoundary[]>)
        } catch (e) {
          if (cancelled) return
          setErrors((prev) => ({ ...prev, [id]: e instanceof Error ? e.message : String(e) }))
        }
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const indicator = INDICATORS.find((i) => i.id === indicatorId)!

  const acsByFips = useMemo(() => {
    const m: Record<string, AcsRecord> = {}
    acs?.data.forEach((r) => { m[r.geoId] = r })
    return m
  }, [acs])

  const placesByFips = useMemo(() => {
    const m: Record<string, PlacesRecord[]> = {}
    places?.data.forEach((r) => {
      if (!m[r.geoId]) m[r.geoId] = []
      m[r.geoId].push(r)
    })
    return m
  }, [places])

  const getValueForCounty = (fips: string): number | undefined => {
    if (indicator.source === 'cdc-places') {
      const records = placesByFips[fips]
      if (!records) return undefined
      const match = records.find((r) => indicator.matcher!(r))
      return match ? indicator.extract(match as unknown as Record<string, unknown>) : undefined
    }
    const row = acsByFips[fips]
    return row ? indicator.extract(row as unknown as Record<string, unknown>) : undefined
  }

  const chartData = useMemo(() => {
    return METRO_COUNTIES.map((c) => ({
      county: c.name,
      value: getValueForCounty(c.fips),
      fips: c.fips,
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acsByFips, placesByFips, indicator])

  const maxValue = Math.max(...chartData.map((d) => d.value ?? 0), 1)
  const colorScale = (v: number | undefined) => {
    if (v === undefined) return '#e5e7eb'
    const t = maxValue > 0 ? v / maxValue : 0
    const hue = 200 - t * 200
    return `hsl(${hue}, 65%, 55%)`
  }
  const radiusScale = (v: number | undefined) => {
    if (v === undefined) return 0
    return 15 + (v / maxValue) * 25
  }

  const tigerFeatures = useMemo(() => {
    if (!tiger?.data) return null
    return {
      type: 'FeatureCollection' as const,
      features: tiger.data
        .filter((b) => METRO_COUNTIES.some((c) => c.fips === b.geoId))
        .map((b) => ({
          type: 'Feature' as const,
          geometry: b.geometry as never,
          properties: { geoId: b.geoId, name: b.geoName },
        })),
    }
  }, [tiger])

  return (
    <FieldReportLayout
      reportNumber="61"
      mastheadMeta={`Candidate #61 · tag P · flagship`}
      navLink={{ to: '/studio', label: '← All instruments' }}
      footerLeft="HUMMBL · Metro Atlanta Health Explorer · Live data"
      footerRight="Candidate #61 · No build authority"
      wide
    >
      <div className="py-8 space-y-6">
        {/* Indicator selector */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 flex items-center gap-4 flex-wrap">
          <div className="text-xs uppercase tracking-wider text-gray-500">Indicator</div>
          <select
            value={indicatorId}
            onChange={(e) => setIndicatorId(e.target.value)}
            className="text-sm border border-gray-300 rounded px-2 py-1"
          >
            {INDICATORS.map((i) => (
              <option key={i.id} value={i.id}>{i.label}{i.isSynthetic ? ' (synthetic)' : ' (live)'}</option>
            ))}
          </select>
          <div className="text-xs text-gray-400">5-county metro Atlanta · {indicator.unit || 'count'}</div>
          {indicator.isSynthetic && (
            <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-0.5">
              Synthetic data — Census API key required for live
            </div>
          )}
        </div>

        {/* Map + Chart */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="text-sm font-semibold text-gray-900 mb-2">Metro Atlanta — {indicator.label}</div>
            {tigerFeatures ? (
              <MapContainer center={[33.78, -84.39]} zoom={8} style={{ height: 360, width: '100%' }} scrollWheelZoom={false}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap" />
                <GeoJSON
                  data={tigerFeatures as never}
                  style={() => ({ color: '#bbb', weight: 1, fillColor: '#f5f5f5', fillOpacity: 0.3 })}
                />
                {METRO_COUNTIES.map((c) => {
                  const v = getValueForCounty(c.fips)
                  return (
                    <CircleMarker
                      key={c.fips}
                      center={[c.lat, c.lon]}
                      radius={radiusScale(v)}
                      pathOptions={{ color: '#fff', weight: 2, fillColor: colorScale(v), fillOpacity: 0.8 }}
                    >
                    </CircleMarker>
                  )
                })}
              </MapContainer>
            ) : (
              <div className="h-[360px] flex items-center justify-center text-sm text-gray-400">
                {errors['census-tiger'] ? `TIGER: ${errors['census-tiger']}` : 'Loading boundaries…'}
              </div>
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="text-sm font-semibold text-gray-900 mb-2">County comparison — {indicator.label}</div>
            <ResponsiveContainer width="100%" height={360}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="county" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <RTooltip formatter={(v: number) => v !== undefined ? `${v.toLocaleString()}${indicator.unit === '%' ? '%' : ''}` : '—'} />
                <Bar dataKey="value" name={indicator.label} fill="#0b5394" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Data table with provenance */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-sm font-semibold text-gray-900 mb-3">County data — {indicator.label}</div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs text-gray-500 uppercase">
                <th className="py-2">County</th>
                <th className="py-2">{indicator.label}</th>
                <th className="py-2">Source</th>
                <th className="py-2">Fetched</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((d) => {
                const prov = indicator.source === 'cdc-places' ? places?.provenance : acs?.provenance
                return (
                  <tr key={d.fips} className="border-b border-gray-100 last:border-0">
                    <td className="py-2 text-gray-900">{d.county}</td>
                    <td className="py-2 text-gray-700">
                      {d.value !== undefined ? `${d.value.toLocaleString()}${indicator.unit === '%' ? '%' : ''}` : '—'}
                    </td>
                    <td className="py-2 text-xs text-gray-500">{prov?.source.slice(0, 50) ?? '—'}</td>
                    <td className="py-2 text-xs text-gray-400">{prov?.fetchedAt.slice(0, 19).replace('T', ' ') ?? '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Integration status */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-xs uppercase tracking-wider text-gray-500 mb-3">Integration status (5 sources)</div>
          <div className="grid grid-cols-5 gap-2">
            {[
              { id: 'census-acs', label: 'Census ACS', data: acs, synthetic: true },
              { id: 'cdc-places', label: 'CDC PLACES', data: places, synthetic: false },
              { id: 'county-health-rankings', label: 'CHR', data: chr, synthetic: false },
              { id: 'ga-dph-oasis', label: 'GA DPH OASIS', data: oasis, synthetic: false },
              { id: 'census-tiger', label: 'Census TIGER', data: tiger, synthetic: true },
            ].map((s) => (
              <div key={s.id} className="text-center p-2 rounded border border-gray-100">
                <div className="text-xs font-medium text-gray-700">{s.label}</div>
                <div className={`text-xs mt-1 ${s.data ? (s.synthetic ? 'text-amber-600' : 'text-green-600') : errors[s.id] ? 'text-red-500' : 'text-gray-400'}`}>
                  {s.data ? `${s.synthetic ? '◐' : '●'} ${Array.isArray(s.data.data) ? s.data.data.length : 1} recs` : errors[s.id] ? '⚠ error' : '…'}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 text-[10px] text-gray-400">
            ● = live data · ◐ = synthetic/metadata fallback · ⚠ = error
          </div>
        </div>

        <footer className="text-xs text-gray-400 pt-4 border-t border-gray-200">
          Flagship prototype — demonstrates the full-depth pattern: live CDC PLACES chronic disease data,
            synthetic ACS demographics (clearly labeled), simplified county boundaries, comparison charts,
            and per-record provenance. The other 13 prototypes are thin shells over the same integration library.
        </footer>
      </div>
    </FieldReportLayout>
  )
}
