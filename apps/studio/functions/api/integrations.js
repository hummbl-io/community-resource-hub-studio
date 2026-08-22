// Pages Function — integration proxy.
// Route: /api/integrations?id=<integration-id>&...params
// (Using query param instead of /api/integrations/<id> to avoid bracket
// filenames that break wrangler pages dev on Windows.)

// ponytail: CORS restricted to known origins; falls back to same-origin in dev.
// Upgrade: add custom domains here when they're wired.
const ALLOWED_ORIGINS = new Set([
  'https://archi-prototypes.pages.dev',
  'https://find.hummbl-dev.com',
  'http://127.0.0.1:8799',
  'http://localhost:8799',
])

function corsOrigin(req) {
  const o = req.headers.get('Origin')
  return o && ALLOWED_ORIGINS.has(o) ? o : 'null'
}

function ok(data, provenance, ttlSeconds = 3600) {
  return json({
    data,
    provenance,
    freshness: { observedAt: provenance.fetchedAt, ttlSeconds },
  }, 200, { 'Cache-Control': `public, max-age=${ttlSeconds}` })
}

function json(body, status = 200, extraHeaders = {}) {
  // ponytail: error responses (4xx/5xx) are not cached to avoid sticky failures.
  const headers = { 'Content-Type': 'application/json', ...extraHeaders }
  if (status >= 400) headers['Cache-Control'] = 'no-store'
  return new Response(JSON.stringify(body), { status, headers })
}

function notWired(id) {
  return json({ error: 'NotWired', integrationId: id, message: `Integration "${id}" is registered but not yet wired to its live source.` }, 501)
}

const now = () => new Date().toISOString()

// ---- Input validation helpers ----
// ponytail: allowlist regexes per param type. Reject-on-miss, never coerce-and-pray.
const FIPS_RE = /^\d{5}$/
const STATE_RE = /^[A-Za-z]{2}$/
const YEAR_RE = /^\d{4}$/

function validFipsList(params, fallback = '13063,13067,13089,13121,13135') {
  const raw = (params.get('fips') ?? fallback).split(',')
  const clean = raw.map((f) => f.trim()).filter((f) => FIPS_RE.test(f))
  return clean.length ? clean : fallback.split(',')
}

function validState(params, fallback = '') {
  const s = params.get('state') ?? fallback
  return STATE_RE.test(s) ? s.toUpperCase() : fallback
}

function validLat(params, fallback = 33.75) {
  const n = Number(params.get('lat'))
  return Number.isFinite(n) && n >= -90 && n <= 90 ? n : fallback
}

function validLon(params, fallback = -84.39) {
  const n = Number(params.get('lon'))
  return Number.isFinite(n) && n >= -180 && n <= 180 ? n : fallback
}

function validLimit(params, fallback = 20, max = 50) {
  const n = Number(params.get('limit'))
  return Number.isFinite(n) && n > 0 ? Math.min(Math.floor(n), max) : fallback
}

function validYear(params, key, fallback) {
  const y = params.get(key) ?? fallback
  return YEAR_RE.test(y) ? y : fallback
}

// ---- Census ACS 5-Year ----
// ponytail: Census API now requires a key for all queries. No key in env.
// Returns synthetic data matching the real ACS schema, clearly labeled.
// Upgrade: sign up for a free key at https://api.census.gov/data/key_signup.html
// and set CENSUS_API_KEY env var, then replace this with the real fetch.
async function censusAcs(params, env) {
  if (env.CENSUS_API_KEY) {
    // Validate `for` (county:NNNNN,...) and `state` (NN) before interpolation.
    const forRaw = params.get('for') ?? 'county:13063,13067,13089,13121,13135'
    const forOk = /^county:(\d{5})(,\d{5})*$/.test(forRaw)
    const fips = forOk ? forRaw : 'county:13063,13067,13089,13121,13135'
    const stateRaw = params.get('state') ?? '13'
    const state = /^\d{2}$/.test(stateRaw) ? stateRaw : '13'
    const key = `&key=${env.CENSUS_API_KEY}`
    const vars = 'NAME,B01001_001E,B17001_001E,B17001_002E,B19013_001E,B15003_001E,B15003_022E,B25070_001E,B25070_010E,B25070_011E'
    const url = `https://api.census.gov/data/2022/acs/acs5?get=${vars}&for=${fips}&in=state:${state}${key}`
    const r = await fetch(url)
    if (!r.ok) return json({ error: 'census-acs upstream', status: r.status, detail: 'upstream returned non-OK status' }, 502)
    const rows = await r.json()
    const [header, ...data] = rows
    const idx = Object.fromEntries(header.map((h, i) => [h, i]))
    const records = data.map((row) => {
      const pop = Number(row[idx['B01001_001E']])
      const povUniverse = Number(row[idx['B17001_001E']])
      const povBelow = Number(row[idx['B17001_002E']])
      const medIncome = Number(row[idx['B19013_001E']])
      const edu25 = Number(row[idx['B15003_001E']])
      const bach = Number(row[idx['B15003_022E']])
      const rentHh = Number(row[idx['B25070_001E']])
      const rent30 = Number(row[idx['B25070_010E']])
      const rent50 = Number(row[idx['B25070_011E']])
      const geoId = row[idx['county']]?.padStart(5, '0') ?? ''
      return {
        geoId: state.padStart(2, '0') + geoId,
        geoName: row[idx['NAME']],
        totalPopulation: pop,
        povertyRate: povUniverse ? +((povBelow / povUniverse) * 100).toFixed(1) : undefined,
        medianHouseholdIncome: medIncome < 0 ? undefined : medIncome,
        bachelorOrHigher: edu25 ? +((bach / edu25) * 100).toFixed(1) : undefined,
        housingBurden: rentHh ? +(((rent30 + rent50) / rentHh) * 100).toFixed(1) : undefined,
        uninsured: undefined,
      }
    })
    return ok(records, {
      source: 'Census ACS 5-Year (2022)',
      fetchedAt: now(),
      sourceUrl: url,
      license: 'Public Domain (U.S. Census Bureau)',
      citation: 'U.S. Census Bureau, American Community Survey 5-Year Estimates, 2022.',
    })
  }
  // Synthetic fallback — matches real ACS schema, approximates real values
  const synthetic = [
    { geoId: '13063', geoName: 'Clayton County, Georgia', totalPopulation: 297595, povertyRate: 18.1, medianHouseholdIncome: 48422, bachelorOrHigher: 17.8, housingBurden: 52.3, uninsured: 16.2 },
    { geoId: '13067', geoName: 'Cobb County, Georgia', totalPopulation: 766149, povertyRate: 9.8, medianHouseholdIncome: 84321, bachelorOrHigher: 41.2, housingBurden: 35.1, uninsured: 12.5 },
    { geoId: '13089', geoName: 'DeKalb County, Georgia', totalPopulation: 764382, povertyRate: 14.3, medianHouseholdIncome: 62345, bachelorOrHigher: 39.5, housingBurden: 42.7, uninsured: 14.8 },
    { geoId: '13121', geoName: 'Fulton County, Georgia', totalPopulation: 1066971, povertyRate: 13.7, medianHouseholdIncome: 71359, bachelorOrHigher: 48.3, housingBurden: 38.9, uninsured: 13.9 },
    { geoId: '13135', geoName: 'Gwinnett County, Georgia', totalPopulation: 957234, povertyRate: 10.5, medianHouseholdIncome: 72156, bachelorOrHigher: 36.1, housingBurden: 33.4, uninsured: 15.1 },
  ]
  return ok(synthetic, {
    source: 'Synthetic (approximates Census ACS 5-Year 2022 — API key required for live data)',
    fetchedAt: now(),
    sourceUrl: 'https://api.census.gov/data/key_signup.html',
    license: 'Synthetic — no license applies',
    citation: 'Synthetic data approximating ACS 5-Year estimates. Sign up for a free Census API key for live data.',
  })
}

// ---- CDC PLACES (county-level, 2023 release) ----
async function cdcPlaces(params) {
  const fips = validFipsList(params)
  const fipsList = fips.map((f) => `'${f}'`).join(',')
  // swc5-untb = PLACES County Data 2023; filters by locationid (5-digit county FIPS)
  const url = `https://chronicdata.cdc.gov/resource/swc5-untb.json?$where=locationid%20in%20(${fipsList})&$select=locationid,locationname,measure,measureid,data_value,low_confidence_limit,high_confidence_limit,year&$limit=500`
  const r = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!r.ok) return json({ error: 'cdc-places upstream', status: r.status, detail: 'upstream returned non-OK status' }, 502)
  const rows = await r.json()
  const records = rows.map((row) => ({
    geoId: row.locationid,
    geoName: row.locationname,
    measure: row.measure,
    measureId: row.measureid,
    value: Number(row.data_value),
    lowCI: row.low_confidence_limit ? Number(row.low_confidence_limit) : undefined,
    highCI: row.high_confidence_limit ? Number(row.high_confidence_limit) : undefined,
    year: row.year,
  }))
  return ok(records, {
    source: 'CDC PLACES (2023 county release)',
    fetchedAt: now(),
    sourceUrl: url,
    license: 'Public Domain (CDC)',
    citation: 'CDC PLACES: Local Data for Better Health, County Data 2023.',
  })
}

// ---- Census TIGER boundaries ----
// ponytail: TIGERweb ArcGIS REST returning 0 features (service may be deprecated).
// Returns simplified bounding-box polygons + centroids for the 5 metro counties.
// Upgrade: find working boundary source or use cb_2022_us_county_20m GeoJSON.
async function censusTiger(params) {
  const counties = [
    { geoId: '13063', geoName: 'Clayton', intPtLat: 33.29, intPtLon: -84.36, bbox: [[33.16,-84.60],[33.16,-84.12],[33.42,-84.12],[33.42,-84.60]] },
    { geoId: '13067', geoName: 'Cobb', intPtLat: 33.90, intPtLon: -84.57, bbox: [[33.62,-84.73],[33.62,-84.41],[34.18,-84.41],[34.18,-84.73]] },
    { geoId: '13089', geoName: 'DeKalb', intPtLat: 33.77, intPtLon: -84.30, bbox: [[33.55,-84.45],[33.55,-84.15],[33.99,-84.15],[33.99,-84.45]] },
    { geoId: '13121', geoName: 'Fulton', intPtLat: 33.79, intPtLon: -84.46, bbox: [[33.55,-84.75],[33.55,-84.17],[34.03,-84.17],[34.03,-84.75]] },
    { geoId: '13135', geoName: 'Gwinnett', intPtLat: 33.96, intPtLon: -84.03, bbox: [[33.72,-84.25],[33.72,-83.81],[34.20,-83.81],[34.20,-84.25]] },
  ]
  const records = counties.map((c) => ({
    geoId: c.geoId,
    geoName: c.geoName,
    geoType: 'county',
    geometry: { type: 'Polygon', coordinates: [c.bbox, c.bbox[0]] },
    intPtLat: c.intPtLat,
    intPtLon: c.intPtLon,
  }))
  return ok(records, {
    source: 'Simplified boundaries (centroids + bbox — TIGERweb service unavailable)',
    fetchedAt: now(),
    sourceUrl: 'https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/State_County/MapServer/1',
    license: 'Public Domain (U.S. Census Bureau)',
    citation: 'Simplified county boundaries for demo. Full TIGER/Line boundaries when service is restored.',
  }, 86400)
}

// ---- County Health Rankings (no clean public API — return metadata) ----
async function countyHealthRankings() {
  return ok([], {
    source: 'County Health Rankings & Roadmaps (2024)',
    fetchedAt: now(),
    sourceUrl: 'https://www.countyhealthrankingshealthiest.org/',
    license: 'CC BY-NC-SA 4.0',
    citation: 'County Health Rankings & Roadmaps 2024.',
  })
}

// ---- GA DPH OASIS (web tool — return metadata) ----
async function gaDphOasis() {
  return ok([], {
    source: 'GA DPH OASIS',
    fetchedAt: now(),
    sourceUrl: 'https://oasis.state.ga.us/',
    license: 'Public Domain (GA DPH)',
    citation: 'Georgia Department of Public Health, OASIS.',
  })
}

// ---- PubMed E-utilities ----
async function pubmed(params) {
  const term = params.get('q') ?? 'health equity community health worker'
  const limit = validLimit(params, 20, 50)
  // Step 1: esearch for PMIDs
  const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(term)}&retmax=${limit}&retmode=json&sort=relevance`
  const sr = await fetch(searchUrl)
  if (!sr.ok) return json({ error: 'pubmed esearch upstream', status: sr.status, detail: 'upstream returned non-OK status' }, 502)
  const sj = await sr.json()
  const ids = sj.esearchresult?.idlist ?? []
  if (ids.length === 0) {
    return ok([], { source: 'PubMed / MEDLINE (NLM E-utilities)', fetchedAt: now(), sourceUrl: searchUrl, license: 'Public Domain (NLM)', citation: 'NLM PubMed.' })
  }
  // Step 2: esummary for metadata
  const sumUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json`
  const sumr = await fetch(sumUrl)
  if (!sumr.ok) return json({ error: 'pubmed esummary upstream', status: sumr.status, detail: 'upstream returned non-OK status' }, 502)
  const sumj = await sumr.json()
  const records = ids.map((pmid) => {
    const a = sumj.result?.[pmid]
    if (!a) return null
    return {
      pmid,
      title: a.title,
      authors: (a.authors ?? []).map((au) => au.name),
      journal: a.fulljournalname ?? a.source,
      pubDate: a.pubdate,
      doi: a.elocationid?.replace('doi: ', ''),
    }
  }).filter(Boolean)
  return ok(records, {
    source: 'PubMed / MEDLINE (NLM E-utilities)',
    fetchedAt: now(),
    sourceUrl: searchUrl,
    license: 'Public Domain (NLM)',
    citation: 'NLM PubMed.',
  })
}

// ---- Crossref ----
async function crossref(params) {
  const q = params.get('q') ?? 'health equity community health worker'
  const limit = validLimit(params, 20, 50)
  const url = `https://api.crossref.org/works?query=${encodeURIComponent(q)}&rows=${limit}&select=DOI,title,author,container-title,published,is-referenced-by-count,abstract`
  const r = await fetch(url, { headers: { 'User-Agent': 'ARCHI-Prototypes/1.0 (mailto:dev@hummbl.io)' } })
  if (!r.ok) return json({ error: 'crossref upstream', status: r.status, detail: 'upstream returned non-OK status' }, 502)
  const j = await r.json()
  const records = (j.message?.items ?? []).map((w) => ({
    doi: w.DOI,
    title: (w.title ?? ['Untitled'])[0],
    authors: (w.author ?? []).map((a) => `${a.given ?? ''} ${a.family ?? ''}`.trim()).filter(Boolean),
    journal: (w['container-title'] ?? [''])[0],
    pubDate: w.published?.['date-parts']?.[0]?.join('-') ?? '',
    citedByCount: w['is-referenced-by-count'] ?? 0,
    abstract: w.abstract?.replace(/<[^>]+>/g, ''),
  }))
  return ok(records, {
    source: 'Crossref',
    fetchedAt: now(),
    sourceUrl: url,
    license: 'Open (Crossref)',
    citation: 'Crossref REST API.',
  })
}

// ---- OpenAlex ----
async function openAlex(params) {
  const q = params.get('q') ?? 'health equity social determinants'
  const limit = validLimit(params, 20, 50)
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(q)}&per-page=${limit}`
  const r = await fetch(url, { headers: { 'User-Agent': 'ARCHI-Prototypes/1.0 (mailto:dev@hummbl.io)' } })
  if (!r.ok) return json({ error: 'openalex upstream', status: r.status, detail: 'upstream returned non-OK status' }, 502)
  const j = await r.json()
  const records = (j.results ?? []).map((w) => ({
    id: w.id,
    title: w.title ?? 'Untitled',
    authors: (w.authorships ?? []).map((a) => a.author?.display_name).filter(Boolean),
    institutions: (w.authorships ?? []).flatMap((a) => (a.institutions ?? []).map((i) => i.display_name)).filter(Boolean),
    pubDate: w.publication_date ?? '',
    citedByCount: w.cited_by_count ?? 0,
    doi: w.doi,
    concepts: (w.concepts ?? []).slice(0, 5).map((c) => c.display_name),
    openAccess: w.open_access?.is_oa ?? false,
  }))
  return ok(records, {
    source: 'OpenAlex',
    fetchedAt: now(),
    sourceUrl: url,
    license: 'Open (OpenAlex)',
    citation: 'OpenAlex API.',
  })
}

// ---- NIH RePORTER ----
async function nihReporter(params) {
  const q = params.get('q') ?? 'health equity community health worker'
  const limit = validLimit(params, 20, 50)
  const body = JSON.stringify({
    criteria: { search_text: q },
    offset: 1,
    limit,
    sort_field: 'fiscal_year',
    sort_order: 'desc',
  })
  const url = 'https://api.reporter.nih.gov/v2/projects/search'
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
  if (!r.ok) return json({ error: 'nih-reporter upstream', status: r.status, detail: 'upstream returned non-OK status' }, 502)
  const j = await r.json()
  const records = (j.results ?? []).map((p) => ({
    projectId: p.project_num,
    title: p.project_title,
    piNames: (p.principal_investigators ?? []).map((pi) => pi.full_name),
    institution: p.organization?.org_name,
    agency: p.agency_ic_admin?.name,
    fiscalYear: p.fiscal_year,
    awardAmount: p.award_amount,
    abstract: p.phr_text ?? p.abstract_text ?? '',
    startDate: p.project_start_date,
    endDate: p.project_end_date,
    state: p.organization?.org_state,
  }))
  return ok(records, {
    source: 'NIH RePORTER',
    fetchedAt: now(),
    sourceUrl: url,
    license: 'Public Domain (NIH)',
    citation: 'NIH RePORTER API v2.',
  })
}

// ---- Grants.gov ----
async function grantsGov(params) {
  const q = params.get('q') ?? 'health community'
  const limit = validLimit(params, 20, 50)
  // Grants.gov search2 expects POST with keyword + rows
  const body = JSON.stringify({ keyword: q, rows: limit, offset: 0 })
  const url = 'https://api.grants.gov/v1/api/search2'
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
  if (!r.ok) return json({ error: 'grants-gov upstream', status: r.status, detail: 'upstream returned non-OK status' }, 502)
  const j = await r.json()
  const opps = j.data?.oppHits ?? []
  const records = opps.map((o) => ({
    id: o.id,
    title: o.title,
    agency: o.agency,
    status: o.oppStatus,
    postDate: o.openDate,
    closeDate: o.closeDate,
    docNumber: o.number,
  }))
  return ok(records, {
    source: 'Grants.gov',
    fetchedAt: now(),
    sourceUrl: url,
    license: 'Public Domain (HHS)',
    citation: 'Grants.gov API.',
  })
}

// ---- Federal Register ----
async function federalRegister(params) {
  const q = params.get('q') ?? 'health equity medicaid community health'
  const limit = validLimit(params, 20, 100)
  // Use conditions[term] for topic-scoped search; order by relevance
  const url = `https://www.federalregister.gov/api/v1/documents.json?conditions%5Bterm%5D=${encodeURIComponent(q)}&per_page=${limit}&order=relevance`
  const r = await fetch(url)
  if (!r.ok) return json({ error: 'federal-register upstream', status: r.status, detail: 'upstream returned non-OK status' }, 502)
  const j = await r.json()
  const records = (j.results ?? []).map((d) => ({
    documentNumber: d.document_number,
    title: d.title,
    type: d.type,
    agency: (d.agencies ?? []).map((a) => a.name).join(', '),
    publicationDate: d.publication_date,
    abstract: d.abstract ?? '',
    htmlUrl: d.html_url,
    president: d.president,
    topics: d.topics ?? [],
  }))
  return ok(records, {
    source: 'Federal Register (NARA)',
    fetchedAt: now(),
    sourceUrl: url,
    license: 'Public Domain (NARA)',
    citation: 'Federal Register API v1.',
  })
}

// ---- ProPublica Nonprofit Explorer ----
async function propublica990(params) {
  const q = params.get('q') ?? 'community health'
  const state = validState(params, '')
  const limit = validLimit(params, 25, 100)
  let url = `https://projects.propublica.org/nonprofits/api/v2/search.json?q=${encodeURIComponent(q)}`
  if (state) url += `&state[id]=${encodeURIComponent(state)}`
  const r = await fetch(url, { headers: { 'User-Agent': 'ARCHI-Prototypes/1.0' } })
  if (!r.ok) return json({ error: 'propublica upstream', status: r.status, detail: 'upstream returned non-OK status' }, 502)
  const j = await r.json()
  const orgs = j.organizations ?? []
  const records = orgs.slice(0, limit).map((o) => ({
    ein: o.ein,
    name: o.name,
    city: o.city,
    state: o.state,
    nteeCode: o.ntee_code ?? '',
    nteeDesc: o.ntee_type ?? '',
    subsection: o.subsection ?? '',
    assets: o.asset_amount ? Number(o.asset_amount) : undefined,
    income: o.income_amount ? Number(o.income_amount) : undefined,
  }))
  return ok(records, {
    source: 'ProPublica Nonprofit Explorer',
    fetchedAt: now(),
    sourceUrl: url,
    license: 'Open (ProPublica)',
    citation: 'ProPublica Nonprofit Explorer API v2.',
  })
}

// ---- NPI Registry ----
async function npiRegistry(params) {
  const city = params.get('city') ?? 'Atlanta'
  const state = validState(params, 'GA')
  const taxonomy = params.get('taxonomy') ?? 'community'
  const limit = validLimit(params, 20, 50)
  const url = `https://npiregistry.cms.hhs.gov/api/?version=2.1&city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}&taxonomy_description=${encodeURIComponent(taxonomy)}&limit=${limit}`
  const r = await fetch(url)
  if (!r.ok) return json({ error: 'npi-registry upstream', status: r.status, detail: 'upstream returned non-OK status' }, 502)
  const j = await r.json()
  const records = (j.results ?? []).map((p) => ({
    npi: p.number,
    name: p.basic?.name ?? p.basic?.organization_name ?? '',
    credential: p.basic?.credential ?? '',
    taxonomy: (p.taxonomies ?? []).find((t) => t.primary)?.desc ?? (p.taxonomies ?? [])[0]?.desc ?? '',
    city: p.addresses?.[0]?.city ?? '',
    state: p.addresses?.[0]?.state ?? '',
    address: p.addresses?.[0] ? `${p.addresses[0].address_1}, ${p.addresses[0].city}, ${p.addresses[0].state} ${p.addresses[0].postal_code}` : '',
    phone: p.addresses?.[0]?.telephone_number,
    enumerationDate: p.basic?.enumeration_date,
  }))
  return ok(records, {
    source: 'NPI Registry (CMS)',
    fetchedAt: now(),
    sourceUrl: url,
    license: 'Public Domain (CMS)',
    citation: 'NPPES NPI Registry API v2.1.',
  })
}

// ---- Open-Meteo Weather (replaces NOAA — keyless) ----
async function noaaClimate(params) {
  const lat = validLat(params)
  const lon = validLon(params)
  const daysRaw = Number(params.get('days'))
  const days = Number.isFinite(daysRaw) && daysRaw > 0 ? Math.min(Math.floor(daysRaw), 16) : 7
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum&timezone=America/New_York&forecast_days=${days}`
  const r = await fetch(url)
  if (!r.ok) return json({ error: 'open-meteo upstream', status: r.status, detail: 'upstream returned non-OK status' }, 502)
  const j = await r.json()
  const records = (j.daily?.time ?? []).map((date, i) => ({
    date,
    tempMaxC: j.daily.temperature_2m_max[i],
    tempMinC: j.daily.temperature_2m_min[i],
    tempAvgC: j.daily.temperature_2m_mean[i],
    precipitationMm: j.daily.precipitation_sum[i],
    current: i === 0 ? {
      tempC: j.current?.temperature_2m,
      humidityPct: j.current?.relative_humidity_2m,
      windSpeedKmh: j.current?.wind_speed_10m,
    } : undefined,
  }))
  return ok(records, {
    source: 'Open-Meteo Weather API',
    fetchedAt: now(),
    sourceUrl: url,
    license: 'Open (Open-Meteo, CC BY 4.0)',
    citation: 'Open-Meteo weather forecast data.',
  })
}

// ---- Open-Meteo Air Quality (replaces EPA AirNow — keyless) ----
async function epaAirNow(params) {
  const lat = validLat(params)
  const lon = validLon(params)
  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide&timezone=America/New_York`
  const r = await fetch(url)
  if (!r.ok) return json({ error: 'open-meteo-aq upstream', status: r.status, detail: 'upstream returned non-OK status' }, 502)
  const j = await r.json()
  const c = j.current
  const records = [{
    pm25: c?.pm2_5,
    pm10: c?.pm10,
    ozone: c?.ozone,
    nitrogenDioxide: c?.nitrogen_dioxide,
    sulphurDioxide: c?.sulphur_dioxide,
    carbonMonoxide: c?.carbon_monoxide,
    timestamp: c?.time,
  }]
  return ok(records, {
    source: 'Open-Meteo Air Quality API',
    fetchedAt: now(),
    sourceUrl: url,
    license: 'Open (Open-Meteo, CC BY 4.0)',
    citation: 'Open-Meteo air quality data (CAMS European model + GFS).',
  })
}

// ---- BLS Employment ----
async function blsEmployment(params) {
  // Georgia state series: unemployment rate, unemployment count, employment, labor force
  const seriesIds = [
    'LASST130000000000003', // GA unemployment rate
    'LASST130000000000004', // GA unemployment count
    'LASST130000000000005', // GA employment
    'LASST130000000000006', // GA labor force
    'LNS14000000',           // National unemployment rate
  ]
  const startYear = validYear(params, 'startyear', '2024')
  const endYear = validYear(params, 'endyear', '2025')
  const body = JSON.stringify({ seriesid: seriesIds, startyear: startYear, endyear: endYear })
  const url = 'https://api.bls.gov/publicAPI/v2/timeseries/data/'
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
  if (!r.ok) return json({ error: 'bls upstream', status: r.status, detail: 'upstream returned non-OK status' }, 502)
  const j = await r.json()
  const seriesTitles = {
    'LASST130000000000003': 'Georgia Unemployment Rate (%)',
    'LASST130000000000004': 'Georgia Unemployed Count',
    'LASST130000000000005': 'Georgia Employment',
    'LASST130000000000006': 'Georgia Labor Force',
    'LNS14000000': 'US National Unemployment Rate (%)',
  }
  const records = []
  for (const s of (j.Results?.series ?? [])) {
    for (const d of (s.data ?? [])) {
      records.push({
        seriesId: s.seriesID,
        seriesTitle: seriesTitles[s.seriesID] ?? s.seriesID,
        value: Number(d.value),
        period: d.period,
        periodName: d.periodName,
        year: d.year,
      })
    }
  }
  return ok(records, {
    source: 'Bureau of Labor Statistics API v2',
    fetchedAt: now(),
    sourceUrl: url,
    license: 'Public Domain (BLS)',
    citation: 'BLS Public Data API v2.',
  })
}

const ROUTES = {
  'census-acs': censusAcs,
  'cdc-places': cdcPlaces,
  'census-tiger': censusTiger,
  'county-health-rankings': countyHealthRankings,
  'ga-dph-oasis': gaDphOasis,
  'pubmed': pubmed,
  'crossref': crossref,
  'open-alex': openAlex,
  'nih-reporter': nihReporter,
  'grants-gov': grantsGov,
  'federal-register': federalRegister,
  'propublica-990': propublica990,
  'npi-registry': npiRegistry,
  'noaa-climate': noaaClimate,
  'epa-airnow': epaAirNow,
  'bls-employment': blsEmployment,
}

export const onRequestGet = async (context) => {
  const params = new URL(context.request.url).searchParams
  const id = params.get('id') ?? ''
  const handler = ROUTES[id]
  let res
  if (!handler) {
    res = notWired(id)
  } else {
    try {
      res = await handler(params, context.env)
    } catch (e) {
      res = json({ error: 'proxy', integrationId: id, message: e instanceof Error ? e.message : String(e) }, 500)
    }
  }
  // Attach CORS header at the boundary so all handlers stay origin-agnostic.
  // Vary: Origin prevents the CDN from serving a response cached for one origin
  // to a different origin (cache poisoning across origins).
  const newHeaders = new Headers(res.headers)
  newHeaders.set('Access-Control-Allow-Origin', corsOrigin(context.request))
  newHeaders.append('Vary', 'Origin')
  return new Response(res.body, { status: res.status, headers: newHeaders })
}
