// Burden Friction Map — SDOH referral journey model.
// Grounded in ARCHI's published burden numbers + documented platform pain points.
// Sources cited inline. This is a diagnostic instrument, not a directory.

export type BurdenBearer = 'resident' | 'chw' | 'provider' | 'cbo' | 'system';

export interface JourneyStep {
  id: string;
  label: string;
  description: string;
  // Who bears the burden at this step (current state, pre-inversion)
  burden: BurdenBearer;
  // Who SHOULD bear it in the inverted model
  invertedBurden: BurdenBearer;
  // Time cost in minutes (median, current state)
  minutesCurrent: number;
  // Time cost in minutes (inverted state)
  minutesInverted: number;
  // Drop-off / leakage rate at this step (current state, 0-1)
  dropOff: number;
  // Friction signals — what goes wrong here
  friction: string[];
  // Evidence source
  source: string;
}

// The 9-step SDOH referral journey.
// Steps adapted from Linear Health's 7 breakpoints + AMA CSAPH closed-loop model +
// ARCHI's published burden description (15-20 calls, 20 hrs paperwork).
export const JOURNEY: JourneyStep[] = [
  {
    id: 'identify',
    label: 'Need identified',
    description: 'A resident\'s health-related social need is recognized — by themselves, a provider, or a CHW.',
    burden: 'resident',
    invertedBurden: 'provider',
    minutesCurrent: 30,
    minutesInverted: 5,
    dropOff: 0.15,
    friction: [
      'Resident must recognize and articulate the need',
      'Screening only happens if resident reaches a clinical setting',
      '40% of SDOH needs never identified (Grady: 80% outpatient screening rate is best-in-class)',
    ],
    source: 'Grady Community Benefit Report 2024; CMS AHC evaluation',
  },
  {
    id: 'screen',
    label: 'Screening & assessment',
    description: 'SDOH screening tool administered. Need categorized (food, housing, utilities, transport, etc.).',
    burden: 'resident',
    invertedBurden: 'resident',
    minutesCurrent: 20,
    minutesInverted: 5,
    dropOff: 0.10,
    friction: [
      'Resident re-tells their story to each new screener',
      'Screening tools vary by site (PRAPARE, AHC-HRSN, custom)',
      'No screening at non-clinical entry points (churches, shelters)',
    ],
    source: 'PRAPARE; CMS AHC HRSN screening tool; ARCHI CRH model',
  },
  {
    id: 'refer',
    label: 'Referral created',
    description: 'A referral is generated — electronically, by phone, or on paper — to a CBO that might help.',
    burden: 'provider',
    invertedBurden: 'system',
    minutesCurrent: 15,
    minutesInverted: 2,
    dropOff: 0.12,
    friction: [
      'Provider must know which CBO handles which need',
      'Directory data often stale (CBOs don\'t update profiles)',
      '25-40% of referrals leak at this stage nationally',
    ],
    source: 'Health Affairs 2019; SIREN Platform Guide; Linear Health',
  },
  {
    id: 'transmit',
    label: 'Referral transmitted',
    description: 'Referral reaches the CBO. In closed-loop systems this is electronic; often it is a phone call or fax.',
    burden: 'provider',
    invertedBurden: 'system',
    minutesCurrent: 25,
    minutesInverted: 1,
    dropOff: 0.18,
    friction: [
      'Grady uses Unite Us; Piedmont uses findhelp; Emory uses Epic — no shared network',
      'PCPs send referral notes 69% of the time; specialists receive them 34% of the time',
      'Phone/fax still common for non-platform CBOs',
    ],
    source: 'Grady CBR 2024; Piedmont Empowered Partners; MedCity News 2025',
  },
  {
    id: 'receive',
    label: 'CBO receives & processes',
    description: 'CBO logs the referral, checks capacity, and decides whether to accept.',
    burden: 'cbo',
    invertedBurden: 'cbo',
    minutesCurrent: 120,
    minutesInverted: 30,
    dropOff: 0.22,
    friction: [
      'CBOs lack staff to process electronic referrals promptly',
      'CBOs report low perceived value of e-referral platforms (Trenton HARP study)',
      'Capacity blindness — CBO may be full but platform doesn\'t reflect it',
    ],
    source: 'Trenton HARP Report 2023; Annals of Family Medicine 2023; NCQA Implementation Guide',
  },
  {
    id: 'contact',
    label: 'Resident contacted',
    description: 'CBO (or CHW) reaches the resident to schedule intake. This is where the burden shifts back.',
    burden: 'resident',
    invertedBurden: 'chw',
    minutesCurrent: 180,
    minutesInverted: 20,
    dropOff: 0.30,
    friction: [
      '15-20 phone calls required to receive help (ARCHI\'s published number)',
      'Resident must be reachable during business hours',
      'Voicemail tag, missed calls, disconnected numbers',
    ],
    source: 'ARCHI / GHPC: "Coordinating Services to Invert the Burden"',
  },
  {
    id: 'eligibility',
    label: 'Eligibility & documentation',
    description: 'Resident must prove they qualify — ID, income, residency, household, sometimes medical records.',
    burden: 'resident',
    invertedBurden: 'system',
    minutesCurrent: 600,
    minutesInverted: 6,
    dropOff: 0.35,
    friction: [
      '20 hours of paperwork (ARCHI\'s published number) — reduced to 6 min by universal app, but only for housing',
      'Same documents requested by multiple agencies',
      'Documents lost between agencies; resident must re-submit',
    ],
    source: 'ARCHI / GHPC; Techbridge ARCHI Common Intake case study',
  },
  {
    id: 'serve',
    label: 'Service delivered',
    description: 'The actual help — food, housing, medical care, benefits enrollment, transportation.',
    burden: 'cbo',
    invertedBurden: 'cbo',
    minutesCurrent: 90,
    minutesInverted: 90,
    dropOff: 0.15,
    friction: [
      'Waitlists for high-demand services (housing, rent assistance)',
      'Fewer than 10% of assistance seekers receive the help they need (ARCHI)',
      'Service may be partial — covers one need but not the bundled need',
    ],
    source: 'ARCHI Who We Are; AJC opinion piece on eviction numbers 2026',
  },
  {
    id: 'close',
    label: 'Outcome recorded & loop closed',
    description: 'CBO documents what was delivered. Referring provider learns whether the need was met.',
    burden: 'cbo',
    invertedBurden: 'system',
    minutesCurrent: 30,
    minutesInverted: 5,
    dropOff: 0.50,
    friction: [
      '37% of US physicians cite no follow-up from social service providers (Commonwealth Fund 2019)',
      'Closed-loop tracking is "the most challenging part" of platform implementation (SIREN)',
      'More than half of AHC navigation cases closed with no HRSN resolved (CMS AHC final report)',
    ],
    source: 'Commonwealth Fund 2019; SIREN Guide; CMS AHC Final Report 2026',
  },
];

// Aggregate metrics for the summary panel.
export const JOURNEY_STATS = {
  // Total time the resident bears in the current model (minutes)
  residentMinutesCurrent: JOURNEY
    .filter((s) => s.burden === 'resident')
    .reduce((sum, s) => sum + s.minutesCurrent, 0),
  // Total time the resident bears in the inverted model
  residentMinutesInverted: JOURNEY
    .filter((s) => s.invertedBurden === 'resident')
    .reduce((sum, s) => sum + s.minutesInverted, 0),
  // Total time across all actors (current)
  totalMinutesCurrent: JOURNEY.reduce((sum, s) => sum + s.minutesCurrent, 0),
  // Total time across all actors (inverted)
  totalMinutesInverted: JOURNEY.reduce((sum, s) => sum + s.minutesInverted, 0),
  // Cumulative drop-off: of 100 residents who start, how many complete the journey
  completionRate: JOURNEY.reduce((rate, s) => rate * (1 - s.dropOff), 1),
};

// Burden bearer labels for display.
export const BURDEN_LABELS: Record<BurdenBearer, { label: string; color: string; icon: string }> = {
  resident: { label: 'Resident', color: 'bg-red-100 text-red-700 border-red-200', icon: '🧍' },
  chw: { label: 'CHW', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: '🤝' },
  provider: { label: 'Provider', color: 'bg-purple-100 text-purple-700 border-purple-200', icon: '🏥' },
  cbo: { label: 'CBO', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: '🏛️' },
  system: { label: 'System', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: '⚙️' },
};

// ARCHI's actual health system partners and the referral platforms they use.
// This is the structural cause of referral breakage — no shared network.
export interface PartnerPlatform {
  partner: string;
  platform: string;
  role: string;
  detail: string;
  source: string;
}

export const PARTNER_PLATFORMS: PartnerPlatform[] = [
  {
    partner: 'Grady Health System',
    platform: 'Unite Us',
    role: 'Safety-net hospital',
    detail: '2,962 referrals in first 9 months. 80% outpatient SDOH screening rate. Launched April 2022.',
    source: 'Grady Community Benefit Report 2022/2024',
  },
  {
    partner: 'Piedmont Healthcare',
    platform: 'findhelp',
    role: 'Health system',
    detail: '"Empowering You" platform. Directory + e-referrals to CBOs. Also uses EpicCare Link for clinical referrals.',
    source: 'Piedmont Empowered Partners',
  },
  {
    partner: 'Emory Healthcare',
    platform: 'Epic (Emory Healthcare Link)',
    role: 'Health system',
    detail: 'Epic-based web portal for external provider access. No public SDOH referral network documented.',
    source: 'Emory Healthcare Link',
  },
  {
    partner: 'Mercy Care',
    platform: 'CRH network (EpicCare Link)',
    role: 'FQHC — CRH pilot site',
    detail: 'ARCHI\'s original Community Resource Hub pilot site. CHWs embedded. The "Wendy" story on ARCHI\'s site.',
    source: 'ARCHI CRH page; Mercy Care CHNA',
  },
  {
    partner: 'ARCHI Housing Portal',
    platform: 'Salesforce (Techbridge)',
    role: 'Housing assistance',
    detail: 'Universal 6-minute application. 100,000+ applications. $5-6M distributed. Cut 20 hrs paperwork → 6 min — but only for housing.',
    source: 'Techbridge ARCHI case study',
  },
];

// The funnel: cumulative survivors at each step (per 100 who enter).
export const FUNNEL: { stepId: string; survivors: number; lost: number }[] = JOURNEY.reduce(
  (acc, step) => {
    const prev = acc.length > 0 ? acc[acc.length - 1].survivors : 100;
    const survivors = Math.round(prev * (1 - step.dropOff));
    acc.push({ stepId: step.id, survivors, lost: prev - survivors });
    return acc;
  },
  [] as { stepId: string; survivors: number; lost: number }[],
);

// ARCHI's published burden numbers — the grounding for the whole toolkit.
export const ARCHI_NUMBERS = {
  phoneCalls: '15–20',
  paperworkHours: '20',
  universalAppMinutes: '6',
  gradyReferrals: '2,962',
  gradyScreeningRate: '80%',
  housingAppsProcessed: '100,000+',
  assistanceDistributed: '$5–6M',
  fewerThanTenPercent: '<10%',
};
