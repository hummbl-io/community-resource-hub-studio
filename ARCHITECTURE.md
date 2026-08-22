# HUMMBL × ARCHI — Field Report Toolkit

A pnpm/turbo monorepo of diagnostic and coordination instruments for the SDOH referral network fragmentation wicked problem in Metro Atlanta.

**The problem:** Five partners. Five platforms. No shared network. A referral from Grady (Unite Us) to a Piedmont-affiliated CBO (findhelp) does not travel electronically — it becomes a phone call or a fax. This is not a software problem any single partner can solve. It is a network problem.

**The approach:** Build instruments that diagnose, visualize, and coordinate around the fragmentation — without requiring any partner to abandon their existing platform. The instruments accumulate coherently in one monorepo, sharing a design system, integration library, and domain data model.

## Structure

```
community-resource-hub-studio/
├── package.json              # root: turbo + pnpm workspace
├── pnpm-workspace.yaml       # packages/* + apps/*
├── turbo.json                # build/dev/typecheck pipeline
├── tsconfig.base.json        # shared TS config
├── packages/
│   ├── design-system/        # @hummbl/design-system
│   ├── integrations/         # @hummbl/integrations
│   └── data/                 # @hummbl/data
└── apps/
    └── studio/               # the SPA — all instruments
```

### @hummbl/design-system
The field-report visual language. One source of truth for the aesthetic across every instrument.
- **tokens.ts** — palette (paper, ink, oxblood, olive, actor colors), fonts (Fraunces, DM Sans, JetBrains Mono), CSS custom properties
- **FieldReportLayout.tsx** — the shared chrome: masthead, main container, footer. Every instrument wraps in this.
- **components.tsx** — Section, TitleBlock, DataCallout, SourceCite, BurdenBadge, DarkCallout, IsIsNot
- **tailwind-preset.js** — shared Tailwind config extension

### @hummbl/integrations
Uniform interface to every external system the toolkit talks to. 20 integration modules across 15 domains (Census ACS, CDC PLACES, Federal Register, PubMed, Grants.gov, NOAA, EPA, etc.). Each integration has a standard `fetch()` method returning `{ data, provenance, freshness }`.

### @hummbl/data
Domain data for the wicked problem. Currently contains the SDOH referral journey model (9 steps, burden allocation, friction metrics), ARCHI's partner platforms (Grady/Unite Us, Piedmont/findhelp, Emory/Epic, Mercy Care/CRH, ARCHI Housing/Salesforce), and ARCHI's published numbers.

### apps/studio
The SPA. Routes:
- `/` — Friction Map (Field Report 01, the signature instrument)
- `/find` — Resource directory (the product prototype)
- `/studio` — Instrument inventory (all 14 candidates)
- `/archi/:slug` — Individual instrument (7 live + 7 shell)

## Commands

```bash
pnpm install                  # install all workspace deps
pnpm build                    # build all packages + apps (turbo)
pnpm --filter studio build    # build just the studio app
pnpm --filter studio deploy   # build + deploy to Cloudflare Pages
pnpm dev                      # dev server (all apps)
pnpm typecheck                # typecheck all packages
```

## How to add a new instrument

1. **Add the manifest entry** in `apps/studio/src/prototypes/manifests.ts`:
   ```ts
   {
     slug: 'my-instrument',
     name: 'My Instrument',
     sourceCandidate: 999,
     tag: 'P',
     lane: 2,
     description: 'What it does.',
     integrationIds: ['census-acs', 'cdc-places'],
     status: 'shell',  // or 'live' if fetching real data
   }
   ```

2. **Create the component** at `apps/studio/src/prototypes/my-instrument/MyInstrument.tsx`:
   ```tsx
   import { FieldReportLayout, Section, palette } from '@hummbl/design-system'
   
   export function MyInstrument() {
     return (
       <FieldReportLayout
         reportNumber="99"
         mastheadMeta="Candidate #999 · tag P"
         navLink={{ to: '/studio', label: '← All instruments' }}
         wide
       >
         {/* your content */}
       </FieldReportLayout>
     )
   }
   ```

3. **Wire the route** in `apps/studio/src/App.tsx` — add to `LIVE_PROTOTYPES` if it has real data, otherwise it automatically gets the PrototypeShell.

4. **If it needs a new integration**, add it to `packages/integrations/src/` and register in `registry.ts`.

5. **If it needs shared domain data**, add it to `packages/data/src/`.

## Design principles

- **Field report, not product.** The aesthetic is ProPublica / Partners In Health impact report. Paper, ink, oxblood, olive. Not healthcare-blue. Not SaaS.
- **Provenance is non-negotiable.** Every number has a source. Every claim has a citation. Use `SourceCite` for every data point.
- **"What this is / is not"** — every instrument honestly frames itself. Use `IsIsNot` to separate diagnostic from claim.
- **One publication.** Every instrument uses `FieldReportLayout` so they feel like issues of the same journal.
- **The wicked problem is permanent.** The instruments don't "solve" the network fragmentation — they make it legible, measurable, and coordinable in perpetuity.
