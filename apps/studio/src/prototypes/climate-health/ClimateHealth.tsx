import { useEffect, useState, useCallback } from 'react'
import { ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts'
import { FieldReportLayout, palette, fonts } from '@hummbl/design-system'
import { noaaClimate, type WeatherRecord } from '@hummbl/integrations'
import { epaAirNow, type AirQualityRecord } from '@hummbl/integrations'
import { cdcPlaces } from '@hummbl/integrations'
import type { PlacesRecord } from '@hummbl/integrations'
import type { IntegrationResult } from '@hummbl/integrations'

const METRO_COUNTIES = [
  { fips: '13063', name: 'Clayton', lat: 33.29, lon: -84.36 },
  { fips: '13067', name: 'Cobb', lat: 33.90, lon: -84.57 },
  { fips: '13089', name: 'DeKalb', lat: 33.77, lon: -84.30 },
  { fips: '13121', name: 'Fulton', lat: 33.79, lon: -84.46 },
  { fips: '13135', name: 'Gwinnett', lat: 33.96, lon: -84.03 },
]

interface State<T> { loading: boolean; data?: T; provenance?: string; error?: string }

// ponytail: AQI categories simplified to EPA breakpoints
function aqiCategory(pm25: number): { label: string; color: string } {
  if (pm25 <= 12) return { label: 'Good', color: '#22c55e' }
  if (pm25 <= 35.4) return { label: 'Moderate', color: '#eab308' }
  if (pm25 <= 55.4) return { label: 'Unhealthy (Sensitive)', color: '#f97316' }
  if (pm25 <= 150.4) return { label: 'Unhealthy', color: '#ef4444' }
  return { label: 'Hazardous', color: '#991b1b' }
}

export function ClimateHealth() {
  const [selectedCounty, setSelectedCounty] = useState(METRO_COUNTIES[3]) // Fulton default
  const [weather, setWeather] = useState<State<WeatherRecord[]>>({ loading: false })
  const [airQuality, setAirQuality] = useState<State<AirQualityRecord[]>>({ loading: false })
  const [places, setPlaces] = useState<State<PlacesRecord[]>>({ loading: false })

  const fetchAll = useCallback(async (county: typeof selectedCounty) => {
    setWeather({ loading: true })
    setAirQuality({ loading: true })
    setPlaces({ loading: true })

    noaaClimate.fetch({ lat: county.lat, lon: county.lon, days: 7 })
      .then((r: IntegrationResult<WeatherRecord[]>) => setWeather({ loading: false, data: r.data, provenance: r.provenance.source }))
      .catch((e) => setWeather({ loading: false, error: e.message }))

    epaAirNow.fetch({ lat: county.lat, lon: county.lon })
      .then((r: IntegrationResult<AirQualityRecord[]>) => setAirQuality({ loading: false, data: r.data, provenance: r.provenance.source }))
      .catch((e) => setAirQuality({ loading: false, error: e.message }))

    cdcPlaces.fetch({ fips: county.fips })
      .then((r: IntegrationResult<PlacesRecord[]>) => setPlaces({ loading: false, data: r.data, provenance: r.provenance.source }))
      .catch((e) => setPlaces({ loading: false, error: e.message }))
  }, [])

  useEffect(() => { fetchAll(selectedCounty) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const chartData = weather.data?.map((w) => ({
    date: w.date.slice(5),
    high: Number(w.tempMaxC.toFixed(1)),
    low: Number(w.tempMinC.toFixed(1)),
    avg: Number(w.tempAvgC.toFixed(1)),
    precip: Number(w.precipitationMm.toFixed(1)),
  })) ?? []

  const aq = airQuality.data?.[0]
  const aqCat = aq ? aqiCategory(aq.pm25) : null

  // Health vulnerability indicators from CDC PLACES
  const vulnerabilityIndicators = places.data?.filter((p) =>
    ['CASTHMA', 'COPD', 'DIABETES', 'BPHIGH', 'OBESITY'].includes(p.measureId)
  ) ?? []

  const vulnChartData = vulnerabilityIndicators.map((p) => ({
    name: p.measureId === 'CASTHMA' ? 'Asthma' : p.measureId === 'COPD' ? 'COPD' : p.measureId === 'DIABETES' ? 'Diabetes' : p.measureId === 'BPHIGH' ? 'Hypertension' : 'Obesity',
    prevalence: p.value,
  }))

  return (
    <FieldReportLayout
      reportNumber="213"
      mastheadMeta={`Candidate #213 · tag P/I · live`}
      navLink={{ to: '/studio', label: '← All instruments' }}
      footerLeft="HUMMBL · Climate & Health Preparedness Map · Live data"
      footerRight="Candidate #213 · No build authority"
      wide
    >
      <div className="py-8 space-y-6">
        {/* County selector */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="text-xs uppercase tracking-wider text-gray-500 mb-2">Select county</div>
          <div className="flex flex-wrap gap-2">
            {METRO_COUNTIES.map((c) => (
              <button
                key={c.fips}
                onClick={() => { setSelectedCounty(c); fetchAll(c) }}
                className={`text-sm px-3 py-1.5 rounded border ${
                  selectedCounty.fips === c.fips
                    ? 'bg-orange-50 border-orange-400 text-orange-700 font-medium'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Current conditions */}
        <div className="grid grid-cols-4 gap-4">
          <CurrentCard
            label="Temperature"
            value={weather.data?.[0]?.current?.tempC !== undefined ? `${weather.data[0].current.tempC.toFixed(1)}°C` : '…'}
            sub={weather.data?.[0] ? `High ${weather.data[0].tempMaxC.toFixed(0)}°C / Low ${weather.data[0].tempMinC.toFixed(0)}°C` : 'loading…'}
            color="bg-orange-50 text-orange-700"
            loading={weather.loading}
          />
          <CurrentCard
            label="Air Quality (PM2.5)"
            value={aq ? `${aq.pm25.toFixed(1)} µg/m³` : '…'}
            sub={aqCat ? aqCat.label : 'loading…'}
            color="bg-white"
            accent={aqCat?.color}
            loading={airQuality.loading}
          />
          <CurrentCard
            label="Humidity"
            value={weather.data?.[0]?.current?.humidityPct !== undefined ? `${weather.data[0].current.humidityPct}%` : '…'}
            sub={weather.data?.[0]?.current?.windSpeedKmh !== undefined ? `Wind ${weather.data[0].current.windSpeedKmh.toFixed(0)} km/h` : 'loading…'}
            color="bg-blue-50 text-blue-700"
            loading={weather.loading}
          />
          <CurrentCard
            label="Ozone"
            value={aq ? `${aq.ozone.toFixed(1)} µg/m³` : '…'}
            sub={aq ? `NO₂ ${aq.nitrogenDioxide.toFixed(0)} µg/m³` : 'loading…'}
            color="bg-purple-50 text-purple-700"
            loading={airQuality.loading}
          />
        </div>

        {/* 7-day forecast chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">7-Day Temperature & Precipitation Forecast</h2>
            <span className="text-xs text-gray-400">{weather.provenance}</span>
          </div>
          {weather.loading ? (
            <div className="text-center py-12 text-sm text-gray-400">Fetching live weather data…</div>
          ) : weather.error ? (
            <ErrorBox msg={weather.error} />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="temp" tick={{ fontSize: 12 }} label={{ value: '°C', angle: -90, position: 'insideLeft' }} />
                <YAxis yAxisId="precip" orientation="right" tick={{ fontSize: 12 }} label={{ value: 'mm', angle: 90, position: 'insideRight' }} />
                <Tooltip />
                <Legend />
                <Area yAxisId="temp" type="monotone" dataKey="high" stroke="#f97316" fill="#fed7aa" name="High °C" />
                <Area yAxisId="temp" type="monotone" dataKey="low" stroke="#3b82f6" fill="#bfdbfe" name="Low °C" />
                <Bar yAxisId="precip" dataKey="precip" fill="#60a5fa" name="Precip mm" />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Health vulnerability + Air quality detail */}
        <div className="grid grid-cols-2 gap-4">
          {/* Health vulnerability */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">Health Vulnerability Indicators</h2>
              <span className="text-xs text-gray-400">{selectedCounty.name} County</span>
            </div>
            {places.loading ? (
              <div className="text-center py-8 text-sm text-gray-400">Fetching CDC PLACES…</div>
            ) : places.error ? (
              <ErrorBox msg={places.error} />
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={vulnChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" tick={{ fontSize: 12 }} label={{ value: '%', position: 'insideBottom' }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={80} />
                  <Tooltip formatter={(v: number) => `${v}%`} />
                  <Bar dataKey="prevalence" fill="#0b5394" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
            <div className="text-xs text-gray-400 mt-2">{places.provenance}</div>
          </div>

          {/* Air quality detail */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">Air Quality Detail</h2>
              <span className="text-xs text-gray-400">{selectedCounty.name} County</span>
            </div>
            {airQuality.loading ? (
              <div className="text-center py-8 text-sm text-gray-400">Fetching air quality…</div>
            ) : airQuality.error ? (
              <ErrorBox msg={airQuality.error} />
            ) : aq ? (
              <div className="space-y-3">
                <AqRow label="PM2.5" value={aq.pm25} unit="µg/m³" cat={aqqiCategory(aq.pm25)} max={150} />
                <AqRow label="PM10" value={aq.pm10} unit="µg/m³" cat={aqqiCategory(aq.pm10 / 2)} max={250} />
                <AqRow label="Ozone" value={aq.ozone} unit="µg/m³" cat={aqqiCategory(aq.ozone / 3)} max={200} />
                <AqRow label="NO₂" value={aq.nitrogenDioxide} unit="µg/m³" cat={aqqiCategory(aq.nitrogenDioxide / 5)} max={200} />
                <AqRow label="SO₂" value={aq.sulphurDioxide} unit="µg/m³" cat={aqqiCategory(aq.sulphurDioxide / 2)} max={100} />
                <AqRow label="CO" value={aq.carbonMonoxide} unit="µg/m³" cat={aqqiCategory(aq.carbonMonoxide / 100)} max={10000} />
              </div>
            ) : null}
            <div className="text-xs text-gray-400 mt-3">{airQuality.provenance}</div>
          </div>
        </div>

        <footer className="text-xs text-gray-400 pt-4 border-t border-gray-200">
          Three live data sources: Open-Meteo Weather (temperature, precipitation, humidity, wind),
          Open-Meteo Air Quality (PM2.5, PM10, ozone, NO₂, SO₂, CO), and CDC PLACES (chronic disease prevalence).
          Every result carries source provenance and fetched-at timestamp.
        </footer>
      </div>
    </FieldReportLayout>
  )
}

// ponytail: simplified AQI scaling — real EPA AQI uses piecewise breakpoints per pollutant
function aqqiCategory(pm25: number) { return aqiCategory(pm25) }

function CurrentCard({ label, value, sub, color, accent, loading }: {
  label: string; value: string; sub: string; color: string; accent?: string; loading: boolean
}) {
  return (
    <div className={`border border-gray-200 rounded-lg p-4 ${color}`}>
      <div className="text-xs uppercase tracking-wider opacity-70">{label}</div>
      <div className="text-2xl font-bold mt-1">{loading ? '…' : value}</div>
      <div className="text-xs mt-1 opacity-70 flex items-center gap-1.5">
        {accent && <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />}
        {sub}
      </div>
    </div>
  )
}

function AqRow({ label, value, unit, cat, max }: {
  label: string; value: number; unit: string; cat: { label: string; color: string }; max: number
}) {
  const pct = Math.min((value / max) * 100, 100)
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-gray-700 font-medium">{label}</span>
        <span className="text-gray-600">{value.toFixed(1)} {unit}</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: cat.color }} />
      </div>
    </div>
  )
}

function ErrorBox({ msg }: { msg: string }) {
  return <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-3">{msg}</div>
}
