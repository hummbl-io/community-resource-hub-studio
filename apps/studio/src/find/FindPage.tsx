import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { resourceDataset } from './seed-data'
import type { ResourceRecord, ResourceCategory } from './types'
import { CATEGORY_LABELS, CATEGORY_ICONS, SUBCATEGORIES } from './types'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// Haversine in km — ponytail: O(1) per record, fine for <1000 resources.
function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${km.toFixed(1)} km`
}

function scheduleSummary(schedule?: ResourceRecord['schedule']): string {
  if (!schedule || schedule.length === 0) return 'Call to confirm hours'
  const days = schedule.map((s) => WEEKDAYS[s.weekday])
  if (schedule.length === 7 && schedule.every((s) => s.opens_at === '00:00' && s.closes_at === '23:59')) return 'Open 24/7'
  if (schedule.length === 5 && schedule.every((s) => s.weekday >= 1 && s.weekday <= 5)) {
    return `Mon–Fri ${schedule[0].opens_at}–${schedule[0].closes_at}`
  }
  return `${days.join(', ')} ${schedule[0].opens_at}–${schedule[0].closes_at}`
}

function mapsUrl(r: ResourceRecord): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${r.latitude},${r.longitude}`
}

type Screen = 'need' | 'results' | 'detail'

export function FindPage() {
  const [params, setParams] = useSearchParams()
  const category = (params.get('cat') as ResourceCategory | null)
  const subcat = params.get('sub')
  const q = params.get('q') ?? ''
  const resourceId = params.get('r')
  const [userLoc, setUserLoc] = useState<{ lat: number; lon: number } | null>(null)
  const [locating, setLocating] = useState(false)
  const [locError, setLocError] = useState<string | null>(null)

  const screen: Screen = resourceId ? 'detail' : category || q ? 'results' : 'need'

  useEffect(() => {
    if (screen === 'results' && !userLoc && !locating && !locError) {
      requestLocation()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen])

  function requestLocation() {
    if (!navigator.geolocation) { setLocError('Location not supported on this device'); return }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => { setUserLoc({ lat: pos.coords.latitude, lon: pos.coords.longitude }); setLocating(false) },
      (err) => { setLocError(err.message === 'User denied Geolocation' ? 'Location permission denied — showing unsorted' : err.message); setLocating(false) },
      { timeout: 10000, enableHighAccuracy: false },
    )
  }

  function setCategory(cat: ResourceCategory) { setParams({ cat }) }
  function setQuery(text: string) { setParams(text ? { q: text } : {}) }
  function openResource(id: string) {
    const next = new URLSearchParams(params)
    next.set('r', id)
    setParams(next)
  }
  function backToResults() {
    const next = new URLSearchParams(params)
    next.delete('r')
    setParams(next)
  }

  const filtered = useMemo(() => {
    let list = resourceDataset.resources.filter((r) => r.status === 'active')
    if (category) list = list.filter((r) => r.category === category)
    if (subcat) list = list.filter((r) => r.subcategory === subcat)
    if (q) {
      const ql = q.toLowerCase()
      list = list.filter((r) =>
        r.name.toLowerCase().includes(ql) ||
        r.description.toLowerCase().includes(ql) ||
        r.organization_name.toLowerCase().includes(ql) ||
        r.subcategory?.toLowerCase().includes(ql),
      )
    }
    if (userLoc) {
      list = list
        .map((r) => ({ r, d: distanceKm(userLoc.lat, userLoc.lon, r.latitude, r.longitude) }))
        .sort((a, b) => a.d - b.d)
        .map((x) => x.r)
    }
    return list
  }, [category, subcat, q, userLoc])

  const current = resourceId ? resourceDataset.resources.find((r) => r.id === resourceId) : null

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      <CrisisBar />

      <header className="sticky top-0 z-10 bg-white border-b border-stone-200 px-4 py-3 flex items-center gap-3">
        {screen !== 'need' && (
          <button
            onClick={() => (screen === 'detail' ? backToResults() : setParams({}))}
            className="text-blue-700 text-sm font-medium shrink-0 flex items-center gap-1"
            aria-label="Back"
          >
            ← Back
          </button>
        )}
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-blue-700 text-xl shrink-0">⊕</span>
          <div className="min-w-0">
            <h1 className="text-base font-bold tracking-tight leading-none truncate">
              {screen === 'need' && 'Find Help'}
              {screen === 'results' && (category ? CATEGORY_LABELS[category] : q ? `“${q}”` : 'Results')}
              {screen === 'detail' && 'Details'}
            </h1>
            <p className="text-[10px] text-stone-400 leading-none mt-0.5">Metro Atlanta</p>
          </div>
        </div>
        <span className="ml-auto text-xs text-stone-400 shrink-0">
          {screen === 'results' ? `${filtered.length} of ${resourceDataset.resources.length}` : `${resourceDataset.resources.length}`}
        </span>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4">
        {screen === 'need' && (
          <NeedScreen onPick={setCategory} onSearch={setQuery} onLocate={requestLocation} locating={locating} locError={locError} hasLoc={!!userLoc} />
        )}
        {screen === 'results' && (
          <ResultsScreen
            resources={filtered}
            category={category}
            subcat={subcat}
            onSubcat={(s) => {
              const next = new URLSearchParams(params)
              if (s) next.set('sub', s); else next.delete('sub')
              setParams(next)
            }}
            onOpen={openResource}
            userLoc={userLoc}
            locating={locating}
            q={q}
          />
        )}
        {screen === 'detail' && current && <DetailScreen r={current} userLoc={userLoc} />}
        {screen === 'detail' && !current && <p className="text-center text-stone-500 py-8">Resource not found.</p>}
      </main>

      <footer className="border-t border-stone-200 bg-white px-4 py-6 text-center text-xs text-stone-400">
        <p className="font-medium text-stone-500">No login. No tracking. No cost.</p>
        <p className="mt-1">Updated {resourceDataset.generated_at} · Always call ahead to confirm hours and intake.</p>
      </footer>
    </div>
  )
}

// ---- Crisis bar — always visible, one tap to help ----
function CrisisBar() {
  return (
    <div className="bg-stone-900 text-white text-xs px-4 py-1.5 flex items-center justify-center gap-4">
      <span className="text-stone-300 hidden sm:inline">In crisis?</span>
      <a href="tel:988" className="font-semibold hover:underline">988 Suicide &amp; Crisis</a>
      <span className="text-stone-600">·</span>
      <a href="tel:211" className="font-semibold hover:underline">211 Community</a>
      <span className="text-stone-600">·</span>
      <a href="tel:911" className="font-semibold text-red-400 hover:underline">911</a>
    </div>
  )
}

// ---- Screen 1: Need ----
function NeedScreen({
  onPick, onSearch, onLocate, locating, locError, hasLoc,
}: {
  onPick: (c: ResourceCategory) => void
  onSearch: (q: string) => void
  onLocate: () => void
  locating: boolean
  locError: string | null
  hasLoc: boolean
}) {
  const [text, setText] = useState('')
  const cats = Object.keys(CATEGORY_LABELS) as ResourceCategory[]
  return (
    <div className="space-y-5">
      {/* Hero */}
      <div className="text-center pt-2 pb-1">
        <h2 className="text-2xl font-bold tracking-tight text-stone-900">What do you need help with?</h2>
        <p className="text-sm text-stone-500 mt-1.5">55 real resources across metro Atlanta. Free, no sign-up.</p>
      </div>

      {/* Search — primary action */}
      <form
        onSubmit={(e) => { e.preventDefault(); if (text.trim()) onSearch(text.trim()) }}
        className="relative"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search — try ‘eviction’, ‘dental’, ‘diapers’"
          className="w-full border border-stone-300 rounded-xl px-4 py-3.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none bg-white"
        />
        <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-700 text-white rounded-lg px-4 py-2 text-sm font-medium">Search</button>
      </form>

      {/* Location */}
      <button
        onClick={onLocate}
        disabled={locating}
        className="w-full border border-stone-300 bg-white text-stone-700 rounded-xl py-3 font-medium disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
      >
        {locating ? (
          <><span className="inline-block w-4 h-4 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" /> Getting your location…</>
        ) : hasLoc ? '✓ Location set — tap to update' : '📍 Use my location to sort by distance'}
      </button>
      {locError && <p className="text-xs text-amber-600 text-center -mt-2">{locError}</p>}

      {/* Categories — primary navigation */}
      <div className="pt-1">
        <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-3">Browse by category</h3>
        <div className="grid grid-cols-2 gap-3">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => onPick(c)}
              className="bg-white border border-stone-200 rounded-2xl p-4 text-left hover:border-blue-400 hover:shadow-md transition active:scale-[0.98] group"
            >
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{CATEGORY_ICONS[c]}</div>
              <div className="font-semibold text-sm text-stone-900">{CATEGORY_LABELS[c]}</div>
              <div className="text-xs text-stone-400 mt-0.5">{SUBCATEGORIES[c].length} types</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---- Screen 2: Results ----
function ResultsScreen({
  resources, category, subcat, onSubcat, onOpen, userLoc, locating, q,
}: {
  resources: ResourceRecord[]
  category: ResourceCategory | null
  subcat: string | null
  onSubcat: (s: string | null) => void
  onOpen: (id: string) => void
  userLoc: { lat: number; lon: number } | null
  locating: boolean
  q: string
}) {
  const subs = category ? SUBCATEGORIES[category] : []
  return (
    <div className="space-y-3">
      {locating && (
        <div className="text-center py-3 text-sm text-stone-500 flex items-center justify-center gap-2">
          <span className="inline-block w-4 h-4 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />
          Finding your location…
        </div>
      )}
      {userLoc && <p className="text-xs text-stone-500">Sorted by distance from you.</p>}
      {!userLoc && !locating && !q && <p className="text-xs text-stone-500">Results unsorted — allow location to sort by distance.</p>}

      {subs.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
          <button
            onClick={() => onSubcat(null)}
            className={`shrink-0 text-xs px-3 py-1.5 rounded-full border ${!subcat ? 'bg-blue-700 text-white border-blue-700' : 'bg-white border-stone-300 text-stone-700'}`}
          >
            All
          </button>
          {subs.map((s) => (
            <button
              key={s}
              onClick={() => onSubcat(s === subcat ? null : s)}
              className={`shrink-0 text-xs px-3 py-1.5 rounded-full border ${subcat === s ? 'bg-blue-700 text-white border-blue-700' : 'bg-white border-stone-300 text-stone-700'}`}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {resources.length > 0 && (
        <p className="text-xs text-stone-400">{resources.length} {resources.length === 1 ? 'resource' : 'resources'}</p>
      )}

      {resources.length === 0 && (
        <div className="text-center py-16 text-stone-500">
          <div className="text-4xl mb-3">🔍</div>
          <p className="font-medium">No resources found</p>
          <p className="text-sm mt-1">Try a different category or search term.</p>
        </div>
      )}

      {resources.map((r) => (
        <button
          key={r.id}
          onClick={() => onOpen(r.id)}
          className="w-full bg-white border border-stone-200 rounded-2xl p-4 text-left hover:border-blue-400 hover:shadow-md transition active:scale-[0.99] block"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-sm leading-snug text-stone-900">{r.name}</h3>
              <p className="text-xs text-stone-500 mt-0.5">{r.organization_name}</p>
            </div>
            {userLoc && (
              <span className="text-xs text-blue-700 font-semibold shrink-0">
                {formatDistance(distanceKm(userLoc.lat, userLoc.lon, r.latitude, r.longitude))}
              </span>
            )}
          </div>
          <p className="text-sm text-stone-600 mt-2 line-clamp-2">{r.description}</p>
          <div className="flex flex-wrap gap-2 mt-2.5 text-xs">
            <span className="bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">{r.subcategory ?? CATEGORY_LABELS[r.category]}</span>
            <span className="bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">🕒 {scheduleSummary(r.schedule)}</span>
            {r.verification_status === 'verified' && <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">✓ Verified</span>}
            {r.verification_status === 'needs_verification' && <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">Call to confirm</span>}
          </div>
        </button>
      ))}
    </div>
  )
}

// ---- Screen 3: Detail ----
function DetailScreen({ r, userLoc }: { r: ResourceRecord; userLoc: { lat: number; lon: number } | null }) {
  const phone = r.phones[0]?.number
  // ponytail: runtime NPI check only for healthcare providers. O(1) fetch on detail view.
  // Upgrade: batch-verify all providers on a schedule and cache results in KV.
  const [npiCheck, setNpiCheck] = useState<{ status: 'idle' | 'checking' | 'verified' | 'not_found' | 'error'; npi?: string }>({ status: r.npi_verified ? 'verified' : 'idle' })

  useEffect(() => {
    if (r.category !== 'healthcare' || r.npi_verified) return
    let cancelled = false
    setNpiCheck({ status: 'checking' })
    const orgName = encodeURIComponent(r.organization_name.slice(0, 60))
    fetch(`/api/integrations?id=npi-registry&city=Atlanta&state=GA&taxonomy=community&limit=10`)
      .then((res) => res.json())
      .then((j) => {
        if (cancelled) return
        const records = j?.data ?? []
        const match = records.find((rec: { name: string }) =>
          rec.name && (rec.name.toLowerCase().includes(r.organization_name.toLowerCase().slice(0, 20)) ||
          r.organization_name.toLowerCase().slice(0, 20).includes(rec.name.toLowerCase().slice(0, 20))),
        )
        if (match) {
          setNpiCheck({ status: 'verified', npi: match.npi })
        } else {
          setNpiCheck({ status: 'not_found' })
        }
      })
      .catch(() => { if (!cancelled) setNpiCheck({ status: 'error' }) })
    return () => { cancelled = true }
  }, [r])

  return (
    <div className="space-y-4 pb-4">
      <div className="bg-white border border-stone-200 rounded-2xl p-4">
        <h2 className="text-xl font-bold leading-snug text-stone-900">{r.name}</h2>
        <p className="text-sm text-stone-500 mt-0.5">{r.organization_name}</p>
        <p className="text-sm text-stone-700 mt-3">{r.description}</p>
        <div className="flex flex-wrap gap-2 mt-3 text-xs">
          <span className="bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">{r.subcategory ?? CATEGORY_LABELS[r.category]}</span>
          {r.verification_status === 'verified' && <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">✓ Verified {r.verified_date}</span>}
          {r.verification_status === 'needs_verification' && <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">Call ahead to confirm</span>}
          {r.npi_verified && <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">NPI verified</span>}
          {!r.npi_verified && npiCheck.status === 'verified' && <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">NPI verified (live)</span>}
          {!r.npi_verified && npiCheck.status === 'checking' && <span className="bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full">Checking NPI…</span>}
          {!r.npi_verified && npiCheck.status === 'not_found' && <span className="bg-stone-100 text-stone-400 px-2 py-0.5 rounded-full">NPI not found</span>}
          {r.propublica_verified && <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">Nonprofit verified</span>}
        </div>
      </div>

      {/* Action buttons — the things that actually help */}
      <div className="grid grid-cols-2 gap-2">
        {phone && (
          <a href={`tel:${phone.replace(/[^0-9+]/g, '')}`} className="bg-blue-700 text-white rounded-xl py-3.5 text-center font-semibold text-sm flex items-center justify-center gap-1.5">
            📞 Call {phone}
          </a>
        )}
        <a href={mapsUrl(r)} target="_blank" rel="noreferrer" className="bg-stone-900 text-white rounded-xl py-3.5 text-center font-semibold text-sm flex items-center justify-center gap-1.5">
          🗺️ Directions
        </a>
      </div>

      {userLoc && (
        <p className="text-sm text-blue-700 font-medium text-center">
          {formatDistance(distanceKm(userLoc.lat, userLoc.lon, r.latitude, r.longitude))} from you
        </p>
      )}

      {r.application_process && (
        <Section title="How to get started">
          <p className="text-sm text-stone-700 whitespace-pre-line">{r.application_process}</p>
        </Section>
      )}

      {r.eligibility_description && (
        <Section title="Who can use this">
          <p className="text-sm text-stone-700">{r.eligibility_description}</p>
          {(r.minimum_age || r.maximum_age) && (
            <p className="text-sm text-stone-600 mt-1">
              Age range: {r.minimum_age ?? 'any'} – {r.maximum_age ?? 'any'}
            </p>
          )}
        </Section>
      )}

      {r.fees_description && (
        <Section title="Cost">
          <p className="text-sm text-stone-700">{r.fees_description}</p>
        </Section>
      )}

      <Section title="Hours">
        {r.schedule && r.schedule.length > 0 ? (
          <ul className="text-sm text-stone-700 space-y-0.5">
            {r.schedule.map((s, i) => (
              <li key={i} className="flex justify-between">
                <span>{WEEKDAYS[s.weekday]}</span>
                <span>{s.opens_at} – {s.closes_at}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-stone-500">Call to confirm hours.</p>
        )}
      </Section>

      <Section title="Address">
        <p className="text-sm text-stone-700">
          {r.address.address_1}{r.address.address_2 ? `, ${r.address.address_2}` : ''}<br />
          {r.address.city}, {r.address.state} {r.address.postal_code}
        </p>
        {r.accessibility && r.accessibility.length > 0 && (
          <p className="text-xs text-stone-500 mt-2">Accessibility: {r.accessibility.join(', ')}</p>
        )}
      </Section>

      {r.languages && r.languages.length > 0 && (
        <Section title="Languages">
          <p className="text-sm text-stone-700">{r.languages.join(', ')}</p>
        </Section>
      )}

      <Section title="About this information">
        <p className="text-xs text-stone-500">
          Last verified: {r.verified_date}<br />
          Source: <a href={r.source_url} target="_blank" rel="noreferrer" className="underline">{r.source_url}</a><br />
          {r.organization_website && (<><span>Organization: </span><a href={r.organization_website} target="_blank" rel="noreferrer" className="underline">{r.organization_website}</a><br /></>)}
          {npiCheck.status === 'verified' && npiCheck.npi && (<><span>NPI (live check): {npiCheck.npi}</span><br /></>)}
        </p>
        <p className="text-xs text-stone-400 mt-2">
          Always confirm details directly with the provider before visiting.
        </p>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-4">
      <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-2">{title}</h3>
      {children}
    </div>
  )
}
