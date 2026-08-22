// Coverage check — the one runnable check for the coverage matrix logic.
// Fails (exit 1) if any registered integration is not covered by a prototype,
// or if any prototype declares an integration id that isn't registered.
// Run: `pnpm coverage` or `npx tsx src/integrations/coverage-check.ts`

declare const process: { exit(code: number): never };

import { INTEGRATIONS, INTEGRATIONS_BY_ID } from './registry';
import { PROTOTYPES } from '../prototypes/manifests';
import { DOMAIN_LABELS } from './types';

let failures = 0
const fail = (msg: string) => { console.error(`✗ ${msg}`); failures++ }
const pass = (msg: string) => console.log(`✓ ${msg}`)

// 1. Every integration is covered by at least one prototype.
const covered = new Set<string>()
for (const p of PROTOTYPES) for (const id of p.integrationIds) covered.add(id)
for (const i of INTEGRATIONS) {
  if (!covered.has(i.id)) fail(`integration "${i.id}" (${i.name}) is not covered by any prototype`)
}
pass(`${covered.size}/${INTEGRATIONS.length} integrations covered by prototypes`)

// 2. Every prototype-declared integration id is registered.
for (const p of PROTOTYPES) {
  for (const id of p.integrationIds) {
    if (!INTEGRATIONS_BY_ID[id]) fail(`prototype "${p.slug}" declares unknown integration "${id}"`)
  }
}
pass(`all prototype-declared integration ids are registered`)

// 3. Every domain has at least one covered integration.
const domains = new Set(INTEGRATIONS.map((i) => i.domain))
for (const d of domains) {
  const inDomain = INTEGRATIONS.filter((i) => i.domain === d)
  const coveredInDomain = inDomain.filter((i) => covered.has(i.id))
  if (coveredInDomain.length === 0) fail(`domain "${d}" (${DOMAIN_LABELS[d]}) has no covered integration`)
}
pass(`${domains.size} domains all have ≥1 covered integration`)

// 4. Summary
const totalCovered = INTEGRATIONS.filter((i) => covered.has(i.id)).length
const pct = Math.round((totalCovered / INTEGRATIONS.length) * 100)
console.log(`\nCoverage: ${totalCovered}/${INTEGRATIONS.length} (${pct}%) across ${domains.size} domains, ${PROTOTYPES.length} prototypes`)

if (failures > 0) {
  console.error(`\n${failures} check(s) failed`)
  process.exit(1)
} else {
  console.log(`\nAll checks passed.`)
}
