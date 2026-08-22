import { useState } from 'react'
import {
  JOURNEY,
  JOURNEY_STATS,
  PARTNER_PLATFORMS,
  FUNNEL,
  ARCHI_NUMBERS,
  type BurdenBearer,
} from '@hummbl/data/journey'
import { FieldReportLayout, palette } from '@hummbl/design-system'

type View = 'current' | 'inverted'

const BURDEN_COLORS: Record<BurdenBearer, string> = palette.actor

const BURDEN_NAMES: Record<BurdenBearer, string> = {
  resident: 'Resident',
  chw: 'CHW',
  provider: 'Provider',
  cbo: 'CBO',
  system: 'System',
}

export function FrictionPage() {
  const [view, setView] = useState<View>('current')
  const [openStep, setOpenStep] = useState<string | null>(null)

  const completionPct = Math.round(JOURNEY_STATS.completionRate * 100)
  const residentHrsCurrent = (JOURNEY_STATS.residentMinutesCurrent / 60).toFixed(0)
  const residentHrsInverted = (JOURNEY_STATS.residentMinutesInverted / 60).toFixed(1)

  // Burden distribution by actor (minutes) for the band visualization
  const burdenByActor = (v: View) => {
    const map: Record<string, number> = {}
    JOURNEY.forEach((s) => {
      const bearer = v === 'current' ? s.burden : s.invertedBurden
      const mins = v === 'current' ? s.minutesCurrent : s.minutesInverted
      map[bearer] = (map[bearer] || 0) + mins
    })
    return map
  }

  return (
    <FieldReportLayout
      reportNumber="01"
      mastheadMeta="2026-08-20 · Metro Atlanta"
      navLink={{ to: '/find', label: 'Resource directory →' }}
      footerLeft="HUMMBL · Built for ARCHI · Not a product"
      footerRight="Candidate #4 · P/I tagged · No build authority"
    >
      {/* Title block — editorial */}
        <section className="pt-12 pb-8 border-b border-[#D6D0C4]">
          <p className="text-xs tracking-[0.15em] uppercase text-[#78716C] mb-4" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            A diagnostic toolkit for the Atlanta Regional Collaborative for Health Improvement
          </p>
          <h1 className="text-5xl sm:text-6xl leading-[0.95] tracking-tight" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600, fontVariationSettings: '"opsz" 144' }}>
            The Burden<br />
            <span className="italic text-[#991B1B]">Friction</span> Map
          </h1>
          <p className="text-lg sm:text-xl text-[#44403C] mt-6 leading-relaxed max-w-2xl" style={{ fontFamily: '"Fraunces", serif', fontWeight: 400 }}>
            ARCHI exists to invert the burden — to shift the work of navigating services off the resident and onto the system.
            This map traces the 9-step referral journey and shows <em>exactly where</em> the system still fails the resident.
          </p>
        </section>

        {/* The thesis — the gut punch */}
        <section className="py-12 border-b border-[#D6D0C4]">
          <div className="grid sm:grid-cols-[1fr_auto] gap-8 items-end">
            <div>
              <p className="text-xs tracking-[0.15em] uppercase text-[#78716C] mb-3" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                The finding
              </p>
              <p className="text-3xl sm:text-4xl leading-[1.1] tracking-tight" style={{ fontFamily: '"Fraunces", serif', fontWeight: 500 }}>
                <span className="text-5xl sm:text-7xl font-bold text-[#1C1917]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>100</span>
                {' '}residents enter the referral system.
                <br />
                <span className="text-5xl sm:text-7xl font-bold text-[#991B1B]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>8</span>
                {' '}receive help.
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[10px] tracking-[0.15em] uppercase text-[#78716C]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>Leakage</div>
              <div className="text-5xl font-bold text-[#991B1B]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>92%</div>
            </div>
          </div>
          <p className="text-sm text-[#78716C] mt-6 max-w-2xl leading-relaxed">
            ARCHI's own published numbers anchor this: a resident makes <strong className="text-[#1C1917]">{ARCHI_NUMBERS.phoneCalls} phone calls</strong> and
            spends <strong className="text-[#1C1917]">{ARCHI_NUMBERS.paperworkHours} hours on paperwork</strong> to receive help.
            Fewer than <strong className="text-[#1C1917]">{ARCHI_NUMBERS.fewerThanTenPercent.replace('<','')}</strong> of assistance seekers get the help they need.
          </p>
        </section>

        {/* The funnel — visual narrowing */}
        <section className="py-12 border-b border-[#D6D0C4]">
          <p className="text-xs tracking-[0.15em] uppercase text-[#78716C] mb-2" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            Fig. 01 — The referral funnel
          </p>
          <h2 className="text-2xl sm:text-3xl tracking-tight mb-8" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>
            Where the 92 fall out
          </h2>

          <div className="space-y-0">
            {FUNNEL.map((f, i) => {
              const step = JOURNEY[i]
              const widthPct = f.survivors
              const isOpen = openStep === step.id
              return (
                <div key={step.id} className="border-b border-[#E7E2D6] last:border-0">
                  {/* The bar */}
                  <button
                    onClick={() => setOpenStep(isOpen ? null : step.id)}
                    className="w-full text-left py-3 flex items-center gap-3 group"
                  >
                    <span className="text-[10px] text-[#A8A29E] w-5 shrink-0 text-right" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                      {i + 1}
                    </span>
                    {/* Funnel bar — width proportional to survivors */}
                    <div className="flex-1 relative h-10 min-w-0">
                      <div
                        className="h-full flex items-center px-3 transition-all duration-300 group-hover:opacity-90"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: BURDEN_COLORS[view === 'current' ? step.burden : step.invertedBurden],
                          minWidth: '60px',
                        }}
                      >
                        <span className="text-[11px] font-medium text-white truncate" style={{ fontFamily: '"DM Sans", sans-serif' }}>
                          {step.label}
                        </span>
                      </div>
                    </div>
                    {/* Survivor count */}
                    <span className="text-sm font-bold w-10 shrink-0 text-right" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                      {f.survivors}
                    </span>
                    {/* Drop-off */}
                    <span className="text-[10px] w-12 shrink-0 text-right" style={{ fontFamily: '"JetBrains Mono", monospace', color: f.lost >= 10 ? '#991B1B' : '#A8A29E' }}>
                      −{f.lost}
                    </span>
                  </button>
                  {/* Expanded detail */}
                  {isOpen && (
                    <div className="pb-5 pl-8 pr-12 animate-[fadeIn_0.2s_ease]">
                      <p className="text-sm text-[#44403C] leading-relaxed mb-3">{step.description}</p>
                      <div className="space-y-1.5 mb-3">
                        {step.friction.map((fr, j) => (
                          <div key={j} className="text-xs text-[#57534E] flex gap-2 leading-relaxed">
                            <span className="text-[#991B1B] shrink-0">▸</span>
                            <span>{fr}</span>
                          </div>
                        ))}
                      </div>
                      <p className="text-[10px] text-[#A8A29E] italic" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                        Source: {step.source}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Funnel legend */}
          <div className="flex flex-wrap gap-x-5 gap-y-2 mt-6 text-[10px]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            {Object.entries(BURDEN_NAMES).map(([key, label]) => (
              <span key={key} className="flex items-center gap-1.5 text-[#78716C]">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: BURDEN_COLORS[key as BurdenBearer] }} />
                {label}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-[#A8A29E] mt-4">Tap any step to see the friction signals and source. Bar color = who bears the burden at that step.</p>
        </section>

        {/* The broken chain — platform fragmentation */}
        <section className="py-12 border-b border-[#D6D0C4]">
          <p className="text-xs tracking-[0.15em] uppercase text-[#78716C] mb-2" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            Fig. 02 — The structural cause
          </p>
          <h2 className="text-2xl sm:text-3xl tracking-tight mb-4" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>
            Five partners. Five platforms. <span className="italic text-[#991B1B]">No shared network.</span>
          </h2>
          <p className="text-sm text-[#44403C] leading-relaxed mb-8 max-w-2xl">
            The referral breaks at the handoff. Grady sends via Unite Us. Piedmont uses findhelp. Emory runs on Epic.
            A referral from Grady to a Piedmont-affiliated CBO does not travel electronically — it becomes a phone call or a fax.
            This is not a software problem any single partner can solve. It is a network problem.
          </p>

          <div className="space-y-3">
            {PARTNER_PLATFORMS.map((p, i) => (
              <div key={p.partner} className="bg-white/60 border border-[#D6D0C4] rounded-lg overflow-hidden">
                <div className="flex items-stretch">
                  {/* Platform color stripe */}
                  <div className="w-1.5 shrink-0" style={{ backgroundColor: i === 4 ? '#4D7C0F' : '#991B1B' }} />
                  <div className="flex-1 p-4">
                    <div className="flex items-baseline justify-between gap-3 flex-wrap">
                      <div>
                        <h3 className="text-sm font-semibold text-[#1C1917]">{p.partner}</h3>
                        <p className="text-[11px] text-[#78716C] mt-0.5">{p.role}</p>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded bg-[#1C1917] text-[#F5F1EA]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                        {p.platform}
                      </span>
                    </div>
                    <p className="text-xs text-[#57534E] mt-2 leading-relaxed">{p.detail}</p>
                    <p className="text-[10px] text-[#A8A29E] mt-2 italic" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                      {p.source}
                    </p>
                  </div>
                </div>
                {/* Broken handoff indicator */}
                {i < PARTNER_PLATFORMS.length - 1 && (
                  <div className="px-4 pb-2 flex items-center gap-2 text-[10px] text-[#991B1B]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                    <span className="border-t border-dashed border-[#991B1B] flex-1" />
                    <span>↮ no electronic handoff</span>
                    <span className="border-t border-dashed border-[#991B1B] flex-1" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* The burden bands — current vs inverted */}
        <section className="py-12 border-b border-[#D6D0C4]">
          <p className="text-xs tracking-[0.15em] uppercase text-[#78716C] mb-2" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            Fig. 03 — Burden distribution
          </p>
          <h2 className="text-2xl sm:text-3xl tracking-tight mb-8" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>
            Who does the work?
          </h2>

          {/* View toggle */}
          <div className="inline-flex border border-[#1C1917] rounded-sm overflow-hidden mb-8">
            <button
              onClick={() => setView('current')}
              className={`px-4 py-2 text-xs font-medium transition ${view === 'current' ? 'bg-[#1C1917] text-[#F5F1EA]' : 'bg-[#F5F1EA] text-[#1C1917] hover:bg-[#E7E2D6]'}`}
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              CURRENT STATE
            </button>
            <button
              onClick={() => setView('inverted')}
              className={`px-4 py-2 text-xs font-medium transition ${view === 'inverted' ? 'bg-[#4D7C0F] text-[#F5F1EA]' : 'bg-[#F5F1EA] text-[#1C1917] hover:bg-[#E7E2D6]'}`}
              style={{ fontFamily: '"JetBrains Mono", monospace' }}
            >
              INVERTED (ARCHI'S GOAL)
            </button>
          </div>

          {/* The stacked burden bar */}
          <BurdenBand burdenMap={burdenByActor(view)} view={view} />

          <div className="grid sm:grid-cols-2 gap-6 mt-8">
            <div className="bg-white/60 border border-[#D6D0C4] rounded-lg p-5">
              <div className="text-[10px] tracking-[0.15em] uppercase text-[#78716C]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                Resident burden
              </div>
              <div className="text-4xl font-bold mt-1" style={{ fontFamily: '"JetBrains Mono", monospace', color: view === 'current' ? '#991B1B' : '#4D7C0F' }}>
                {view === 'current' ? `${residentHrsCurrent}h` : `${residentHrsInverted}h`}
              </div>
              <p className="text-xs text-[#78716C] mt-2 leading-relaxed">
                {view === 'current'
                  ? 'The resident makes the calls, gathers the documents, re-tells their story, follows up. This is the burden ARCHI exists to dismantle.'
                  : 'The system, CHW, and provider absorb the navigation work. The resident consents, shows up, receives. This is what "invert" means.'}
              </p>
            </div>
            <div className="bg-white/60 border border-[#D6D0C4] rounded-lg p-5">
              <div className="text-[10px] tracking-[0.15em] uppercase text-[#78716C]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                Total system effort
              </div>
              <div className="text-4xl font-bold mt-1 text-[#1C1917]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                {view === 'current'
                  ? `${(JOURNEY_STATS.totalMinutesCurrent / 60).toFixed(0)}h`
                  : `${(JOURNEY_STATS.totalMinutesInverted / 60).toFixed(0)}h`}
              </div>
              <p className="text-xs text-[#78716C] mt-2 leading-relaxed">
                {view === 'current'
                  ? 'Across all actors. Most of it is redundant — re-screening, re-contacting, re-documenting.'
                  : 'Less total work, not just shifted work. Inversion eliminates redundancy, not just redistributes it.'}
              </p>
            </div>
          </div>
        </section>

        {/* The inversion — grounded in ARCHI's own win */}
        <section className="py-12 border-b border-[#D6D0C4]">
          <p className="text-xs tracking-[0.15em] uppercase text-[#78716C] mb-2" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            The precedent
          </p>
          <h2 className="text-2xl sm:text-3xl tracking-tight mb-6" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>
            ARCHI already did this once.
          </h2>
          <div className="bg-[#1C1917] text-[#F5F1EA] rounded-lg p-6 sm:p-8">
            <p className="text-lg leading-relaxed" style={{ fontFamily: '"Fraunces", serif', fontWeight: 400 }}>
              The Techbridge-built housing portal took ARCHI's universal application and cut
              <span className="text-3xl font-bold text-[#FCD34D] mx-2" style={{ fontFamily: '"JetBrains Mono", monospace' }}>20h → 6m</span>
              of paperwork. <span className="font-semibold">{ARCHI_NUMBERS.housingAppsProcessed}</span> applications.
              <span className="font-semibold"> {ARCHI_NUMBERS.assistanceDistributed}</span> distributed.
            </p>
            <p className="text-sm text-[#D6D0C4] mt-4 leading-relaxed">
              That was for housing. The same inversion has not been achieved for healthcare, food, benefits, or behavioral health referrals —
              because those referrals cross organizational boundaries where no shared platform exists.
            </p>
            <p className="text-[10px] text-[#A8A29E] mt-4 italic" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
              Source: Techbridge ARCHI Common Intake & Collaboration Platform case study
            </p>
          </div>
        </section>

        {/* What this toolkit is / is not */}
        <section className="py-12 border-b border-[#D6D0C4]">
          <div className="grid sm:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-bold tracking-[0.1em] uppercase text-[#4D7C0F] mb-3" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                What this is
              </h3>
              <ul className="space-y-2 text-sm text-[#44403C] leading-relaxed">
                <li>• A diagnostic instrument — the first step is measuring where the friction is</li>
                <li>• Grounded in ARCHI's published numbers and partner platforms</li>
                <li>• A conversation starter for where intervention would compress the most burden</li>
                <li>• Candidate #4 from the 240-candidate map — "Invert the Burden Friction Map"</li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-[0.1em] uppercase text-[#991B1B] mb-3" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                What this is not
              </h3>
              <ul className="space-y-2 text-sm text-[#44403C] leading-relaxed">
                <li>• Another resource directory (ARCHI has the CRH network; the state has Georgia 211)</li>
                <li>• A claim about what ARCHI needs or lacks — that's Aviva's call</li>
                <li>• Measured data from ARCHI's own referral logs — these are published medians</li>
                <li>• A product. No build or partnership authority exists. This is a concept prototype.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Methodology */}
        <section className="py-10 pb-16">
          <h3 className="text-xs tracking-[0.15em] uppercase text-[#78716C] mb-4" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            Methodology & sources
          </h3>
          <div className="text-xs text-[#78716C] space-y-2 leading-relaxed max-w-2xl">
            <p>
              The 9-step journey is adapted from Linear Health's referral leakage breakpoints, the AMA CSAPH closed-loop referral model,
              and ARCHI's published burden description. Time and drop-off estimates are medians from cited sources, not ARCHI-specific measured data.
            </p>
            <p>
              A production version would ingest ARCHI's own referral logs — the platform data exists (Unite Us, findhelp, Salesforce) but is not currently aggregated across partners.
              That aggregation is itself part of the intervention this toolkit proposes.
            </p>
            <p className="pt-2 text-[#A8A29E]">
              Sources: ARCHI/GHPC publications · Grady Community Benefit Reports 2022/2024 · CMS AHC evaluation · Commonwealth Fund 2019 · SIREN Platform Guide · Health Affairs 2019 · Trenton HARP Report · Techbridge case studies · Piedmont/Emory/Mercy Care public documentation.
            </p>
          </div>
        </section>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </FieldReportLayout>
  )
}

// The stacked horizontal burden bar — shows who bears the time
function BurdenBand({ burdenMap, view }: { burdenMap: Record<string, number>; view: View }) {
  const total = Object.values(burdenMap).reduce((a, b) => a + b, 0)
  const actors = Object.keys(BURDEN_NAMES) as BurdenBearer[]
  const segments = actors
    .filter((a) => burdenMap[a] > 0)
    .map((a) => ({ actor: a, minutes: burdenMap[a], pct: (burdenMap[a] / total) * 100 }))

  return (
    <div>
      <div className="flex h-16 rounded-sm overflow-hidden border border-[#1C1917]">
        {segments.map((s) => (
          <div
            key={s.actor}
            className="flex items-center justify-center transition-all duration-500"
            style={{
              width: `${s.pct}%`,
              backgroundColor: BURDEN_COLORS[s.actor],
              minWidth: s.pct > 8 ? 'auto' : '0',
            }}
          >
            {s.pct > 8 && (
              <span className="text-[10px] font-medium text-white" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                {Math.round(s.minutes / 60 * 10) / 10}h
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3 text-[10px]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
        {segments.map((s) => (
          <span key={s.actor} className="flex items-center gap-1.5 text-[#78716C]">
            <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: BURDEN_COLORS[s.actor] }} />
            {BURDEN_NAMES[s.actor]} · {Math.round(s.minutes / 60 * 10) / 10}h ({Math.round(s.pct)}%)
          </span>
        ))}
      </div>
      <p className="text-[11px] text-[#A8A29E] mt-3">
        {view === 'current'
          ? 'The red band is the resident\'s share — 14 of 18 total hours. Inversion is not about reducing total effort. It is about collapsing the red band.'
          : 'The red band has collapsed. The system, CHW, and provider now carry the navigation. The resident\'s 14 hours became 6 minutes.'}
      </p>
    </div>
  )
}
