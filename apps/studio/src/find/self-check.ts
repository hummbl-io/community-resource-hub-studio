// Self-check for the find module — runs with plain node, no test framework.
// Verifies: seed data integrity, HSDS field completeness, no duplicate IDs,
// valid categories, valid coordinates, valid phone format.
// Run: node --experimental-strip-types src/find/self-check.ts

import { resourceDataset } from './seed-data.ts'
import { CATEGORY_LABELS, SUBCATEGORIES } from './types.ts'
import type { ResourceCategory } from './types.ts'

interface Failure { id: string; field: string; message: string }
const failures: Failure[] = []
const seenIds = new Set<string>()
const validCats = new Set(Object.keys(CATEGORY_LABELS) as ResourceCategory[])

for (const r of resourceDataset.resources) {
  // Unique ID
  if (seenIds.has(r.id)) failures.push({ id: r.id, field: 'id', message: 'duplicate ID' })
  seenIds.add(r.id)

  // Required HSDS fields
  const required: (keyof typeof r)[] = ['id', 'name', 'description', 'status', 'category', 'organization_name', 'address', 'latitude', 'longitude', 'phones', 'verified_date', 'source_url', 'verification_status']
  for (const f of required) {
    if (!r[f] || (Array.isArray(r[f]) && (r[f] as unknown[]).length === 0)) {
      failures.push({ id: r.id, field: String(f), message: 'missing or empty' })
    }
  }

  // Valid category
  if (!validCats.has(r.category)) {
    failures.push({ id: r.id, field: 'category', message: `invalid category: ${r.category}` })
  }

  // Valid subcategory (if set, must be in SUBCATEGORIES for that category)
  if (r.subcategory && SUBCATEGORIES[r.category] && !SUBCATEGORIES[r.category].includes(r.subcategory)) {
    failures.push({ id: r.id, field: 'subcategory', message: `'${r.subcategory}' not in SUBCATEGORIES[${r.category}]` })
  }

  // Valid coordinates (metro Atlanta bounds — roughly)
  if (typeof r.latitude !== 'number' || r.latitude < 33.0 || r.latitude > 34.5) {
    failures.push({ id: r.id, field: 'latitude', message: `out of bounds: ${r.latitude}` })
  }
  if (typeof r.longitude !== 'number' || r.longitude < -85.0 || r.longitude > -83.5) {
    failures.push({ id: r.id, field: 'longitude', message: `out of bounds: ${r.longitude}` })
  }

  // Address completeness
  if (!r.address.address_1 || !r.address.city || !r.address.state || !r.address.postal_code) {
    failures.push({ id: r.id, field: 'address', message: 'incomplete address' })
  }
  if (r.address.state !== 'GA') {
    failures.push({ id: r.id, field: 'address.state', message: `expected GA, got ${r.address.state}` })
  }

  // Phone format — should have at least 3 digits (allows 988, 211 short codes)
  for (const p of r.phones) {
    const digits = (p.number || '').replace(/[^0-9]/g, '')
    if (digits.length < 3) {
      failures.push({ id: r.id, field: 'phones', message: `phone too short: ${p.number}` })
    }
  }

  // Verification status must be one of the three valid values
  if (!['verified', 'needs_verification', 'outdated'].includes(r.verification_status)) {
    failures.push({ id: r.id, field: 'verification_status', message: `invalid: ${r.verification_status}` })
  }

  // Schedule entries (if present) must have valid weekday and time format
  if (r.schedule) {
    for (const s of r.schedule) {
      if (s.weekday < 0 || s.weekday > 6) {
        failures.push({ id: r.id, field: 'schedule', message: `invalid weekday: ${s.weekday}` })
      }
      if (!/^\d{2}:\d{2}$/.test(s.opens_at) || !/^\d{2}:\d{2}$/.test(s.closes_at)) {
        failures.push({ id: r.id, field: 'schedule', message: `invalid time format: ${s.opens_at}-${s.closes_at}` })
      }
    }
  }
}

// Category balance check — each category should have at least 5 resources
const catCounts: Record<string, number> = {}
for (const r of resourceDataset.resources) {
  catCounts[r.category] = (catCounts[r.category] || 0) + 1
}
for (const cat of Object.keys(CATEGORY_LABELS)) {
  if ((catCounts[cat] || 0) < 5) {
    failures.push({ id: '__dataset__', field: 'balance', message: `category ${cat} has only ${catCounts[cat] || 0} resources (min 5)` })
  }
}

// Report
const total = resourceDataset.resources.length
console.log(`\n=== Find Module Self-Check ===`)
console.log(`Resources: ${total}`)
console.log(`Categories: ${JSON.stringify(catCounts)}`)
console.log(`Unique IDs: ${seenIds.size}`)

if (failures.length === 0) {
  console.log(`\n✓ ALL CHECKS PASSED (${total} resources, 0 failures)`)
  process.exit(0)
} else {
  console.error(`\n✗ ${failures.length} FAILURE(S):`)
  for (const f of failures) {
    console.error(`  [${f.id}] ${f.field}: ${f.message}`)
  }
  process.exit(1)
}
