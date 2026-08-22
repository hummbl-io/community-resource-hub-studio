import { useEffect, useState, useCallback } from 'react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line } from 'recharts'
import { FieldReportLayout, palette, fonts } from '@hummbl/design-system'
import { censusAcs } from '@hummbl/integrations'
import type { AcsRecord } from '@hummbl/integrations'
import { blsEmployment, type BlsRecord } from '@hummbl/integrations'
import { cdcPlaces } from '@hummbl/integrations'
import type { PlacesRecord } from '@hummbl/integrations'
import type { IntegrationResult } from '@hummbl/integrations'

const METRO_COUNTIES = [
  { fips: '13063', name: 'Clayton' },
  { fips: '13067', name: 'Cobb' },
  { fips: '13089', name: 'DeKalb' },
  { fips: '13121', name: 'Fulton' },
  { fips: '13135', name: 'Gwinnett' },
]

interface State<T> { loading: boolean; data?: T; provenance?: string; error?: string }

export function SodhMap() {
  const [acs, setAcs] = useState<State<AcsRecord[]>>({ loading: false })
  const [bls, setBls] = useState<State<BlsRecord[]>>({ loading: false })
  const [places, setPlaces] = useState<State<PlacesRecord[]>>({ loading: false })

  const fetchAll = useCallback(async () => {
    setAcs({ loading: true })
    setBls({ loading: true })
    setPlaces({ loading: true })

    censusAcs.fetch({})
      .then((r: IntegrationResult<AcsRecord[]>) => setAcs({ loading: false, data: r.data, provenance: r.provenance.source }))
      .catch((e) => setAcs({ loading: false, error: e.message }))

    blsEmployment.fetch({})
      .then((r: IntegrationResult<BlsRecord[]>) => setBls({ loading: false, data: r.data, provenance: r.provenance.source }))
      .catch((e) => setBls({ loading: false, error: e.message }))

    cdcPlaces.fetch({})
      .then((r: IntegrationResult<PlacesRecord[]>) => setPlaces({ loading: false, data: r.data, provenance: r.provenance.source }))
      .catch((e) => setPlaces({ loading: false, error: e.message }))
  }, [])

  useEffect(() => { fetchAll() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Build composite SDOH index per county (0-100 scale, higher = more need)
  const countyScores = METRO_COUNTIES.map((c) => {
    const acsData = acs.data?.find((a) => a.geoId === c.fips)
    const placesData = places.data?.filter((p) => p.geoId === c.fips)
    if (!acsData) return { county: c.name, poverty: 0, uninsured: 0, housingBurden: 0, health: 0, composite: 0 }

    const poverty = acsData.povertyRate ?? 0
    const uninsured = acsData.uninsured ?? 0
    const housingBurden = acsData.housingBurden ?? 0
    // Health vulnerability: average of key chronic disease prevalence
    const healthIndicators = ['DIABETES', 'BPHIGH', 'OBESITY', 'CASTHMA']
    const healthValues = healthIndicators.map((id) => placesData?.find((p) => p.measureId === id)?.value).filter(Boolean) as number[]
    const health = healthValues.length ? healthValues.reduce((a, b) => a + b, 0) / healthValues.length : 0

    // Composite: weighted average (normalized roughly to 0-100)
    const composite = (poverty * 0.3 + uninsured * 0.2 + housingBurden * 0.2 + health * 0.3)

    return {
      county: c.name,
      poverty: Number(poverty.toFixed(1)),
      uninsured: Number(uninsured.toFixed(1)),
      housingBurden: Number(housingBurden.toFixed(1)),
      health: Number(health.toFixed(1)),
      composite: Number(composite.toFixed(1)),
    }
  })

  // Radar chart data for comparison
  const radarData = countyScores.map((c) => ({
    county: c.county,
    Poverty: c.poverty,
    Uninsured: c.uninsured,
    Housing: c.housingBurden,
    Health: c.health,
  }))

  // BLS employment trend data
  const blsUnemployment = bls.data?.filter((d) => d.seriesId === 'LASST130000000000003') ?? []
  const blsChartData = blsUnemployment
    .sort((a, b) => (a.year + a.period).localeCompare(b.year + b.period))
    .slice(-12)
    .map((d) => ({
      month: `${d.periodName.slice(0, 3)} ${d.year.slice(2)}`,
      'GA Unemployment %': d.value,
    }))

  const blsNational = bls.data?.filter((d) => d.seriesId === 'LNS14000000') ?? []
  const blsNationalMap = new Map(blsNational.map((d) => [`${d.year}${d.period}`, d.value]))
  const blsChartCombined = blsChartData.map((d) => {
    const key = blsUnemployment.find((b) => `${b.periodName.slice(0, 3)} ${b.year.slice(2)}` === d.month)
    const natKey = key ? `${key.year}${key.period}` : ''
    return { ...d, 'US Unemployment %': blsNationalMap.get(natKey) ?? null }
  })

  const sortedCounties = [...countyScores].sort((a, b) => b.composite - a.composite)

  return (
    <FieldReportLayout
      reportNumber="70"
      mastheadMeta={`Candidate #70 · tag P · live`}
      navLink={{ to: '/studio', label: '← All instruments' }}
      footerLeft="HUMMBL · Social Determinants Composite Map · Live data"
      footerRight="Candidate #70 · No build authority"
      wide
    >
      <div className="py-8 space-y-6">
        {/* Composite ranking */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Composite SDOH Need Index (higher = more need)</h2>
          <div className="space-y-2">
            {sortedCounties.map((c, i) => (
              <div key={c.county} className="flex items-center gap-3">
                <div className="text-xs text-gray-400 w-4">{i + 1}</div>
                <div className="text-sm font-medium text-gray-900 w-20">{c.county}</div>
                <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full flex items-center justify-end px-2 text-xs text-white font-medium"
                    style={{
                      width: `${Math.min(c.composite, 100)}%`,
                      backgroundColor: c.composite > 40 ? '#dc2626' : c.composite > 30 ? '#f97316' : c.composite > 20 ? '#eab308' : '#22c55e',
                    }}
                  >
                    {c.composite}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-xs text-gray-400 mt-3">
            Weights: poverty 30% · uninsurance 20% · housing burden 20% · chronic disease 30%
          </div>
        </div>

        {/* Radar + BLS trend */}
        <div className="grid grid-cols-2 gap-4">
          {/* Radar chart */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">SDOH Dimensions by County</h2>
            {acs.loading || places.loading ? (
              <div className="text-center py-12 text-sm text-gray-400">Loading data…</div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={[
                  { dimension: 'Poverty %', ...Object.fromEntries(radarData.map((r) => [r.county, r.Poverty])) },
                  { dimension: 'Uninsured %', ...Object.fromEntries(radarData.map((r) => [r.county, r.Uninsured])) },
                  { dimension: 'Housing %', ...Object.fromEntries(radarData.map((r) => [r.county, r.Housing])) },
                  { dimension: 'Health %', ...Object.fromEntries(radarData.map((r) => [r.county, r.Health])) },
                ]}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11 }} />
                  <PolarRadiusAxis tick={{ fontSize: 10 }} angle={90} />
                  {METRO_COUNTIES.map((c, i) => (
                    <Radar key={c.fips} name={c.name} dataKey={c.name} stroke={COLORS[i]} fill={COLORS[i]} fillOpacity={0.1} />
                  ))}
                  <Legend />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* BLS unemployment trend */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Unemployment Trend: Georgia vs US</h2>
            {bls.loading ? (
              <div className="text-center py-12 text-sm text-gray-400">Fetching BLS data…</div>
            ) : bls.error ? (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-3">{bls.error}</div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={blsChartCombined}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} label={{ value: '%', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="GA Unemployment %" stroke="#0b5394" strokeWidth={2} />
                  <Line type="monotone" dataKey="US Unemployment %" stroke="#dc2626" strokeWidth={2} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            )}
            <div className="text-xs text-gray-400 mt-2">{bls.provenance}</div>
          </div>
        </div>

        {/* Detailed comparison table */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Detailed SDOH Comparison</h2>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 text-gray-500 font-medium">County</th>
                <th className="text-right py-2 text-gray-500 font-medium">Population</th>
                <th className="text-right py-2 text-gray-500 font-medium">Poverty %</th>
                <th className="text-right py-2 text-gray-500 font-medium">Median Income</th>
                <th className="text-right py-2 text-gray-500 font-medium">Housing Burden %</th>
                <th className="text-right py-2 text-gray-500 font-medium">Uninsured %</th>
                <th className="text-right py-2 text-gray-500 font-medium">Composite</th>
              </tr>
            </thead>
            <tbody>
              {countyScores.map((c) => {
                const acsData = acs.data?.find((a) => a.geoId === METRO_COUNTIES.find((mc) => mc.name === c.county)?.fips)
                return (
                  <tr key={c.county} className="border-b border-gray-100">
                    <td className="py-2 text-gray-900 font-medium">{c.county}</td>
                    <td className="text-right text-gray-600">{acsData?.totalPopulation?.toLocaleString() ?? '—'}</td>
                    <td className="text-right text-gray-600">{c.poverty}%</td>
                    <td className="text-right text-gray-600">${acsData?.medianHouseholdIncome?.toLocaleString() ?? '—'}</td>
                    <td className="text-right text-gray-600">{c.housingBurden}%</td>
                    <td className="text-right text-gray-600">{c.uninsured}%</td>
                    <td className="text-right font-semibold text-gray-900">{c.composite}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <div className="text-xs text-gray-400 mt-3">
            ACS data: {acs.provenance} · CDC PLACES: {places.provenance}
          </div>
        </div>

        <footer className="text-xs text-gray-400 pt-4 border-t border-gray-200">
          Three data sources: BLS (live Georgia + national unemployment trends), CDC PLACES (live chronic disease prevalence),
          Census ACS (synthetic demographics — upgrade with free API key). Composite index weights are illustrative.
        </footer>
      </div>
    </FieldReportLayout>
  )
}

const COLORS = ['#0b5394', '#dc2626', '#22c55e', '#f97316', '#8b5cf6']
