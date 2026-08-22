// Prototype manifests — each prototype declares which integrations it uses.
// The coverage matrix auto-generates from this + the integration registry.

export type PrototypeStatus = 'flagship' | 'live' | 'shell' | 'stub';

export interface PrototypeManifest {
  slug: string;            // URL slug
  name: string;            // display name
  sourceCandidate: number; // # from the 240 map
  tag: string;             // 'P' | 'I' | 'S' | 'P/I' | 'I/S' etc.
  lane: 1 | 2 | 3 | 4;     // which convergence lane
  description: string;
  integrationIds: string[];// which integrations this prototype exercises
  status: PrototypeStatus;
}

export const PROTOTYPES: PrototypeManifest[] = [
  {
    slug: 'health-explorer',
    name: 'Metro Atlanta Health Explorer',
    sourceCandidate: 61,
    tag: 'P',
    lane: 2,
    description: 'Interactive regional health indicators across the 5-county metro — prevalence, mortality, disparities, SDOH.',
    integrationIds: ['census-acs', 'cdc-places', 'county-health-rankings', 'ga-dph-oasis', 'census-tiger'],
    status: 'flagship',
  },
  {
    slug: 'sodh-map',
    name: 'Social Determinants Composite Map',
    sourceCandidate: 70,
    tag: 'P',
    lane: 2,
    description: 'Composite SDOH index — housing, transportation, poverty, access, education, environment.',
    integrationIds: ['hud-housing', 'bls-employment', 'epa-ejscreen', 'usda-food-access', 'census-acs', 'census-tiger'],
    status: 'live',
  },
  {
    slug: 'resource-directory',
    name: 'Public Resource Directory Explorer',
    sourceCandidate: 25,
    tag: 'P',
    lane: 2,
    description: 'Search community services by geography, need, eligibility — Open Referral HSDS compliant.',
    integrationIds: ['open-referral', 'api-211', 'findhelp'],
    status: 'shell',
  },
  {
    slug: 'partner-map',
    name: 'Interactive Partner Ecosystem Map',
    sourceCandidate: 13,
    tag: 'P',
    lane: 2,
    description: 'Visualize ARCHI partner organizations by sector, geography, population, initiative.',
    integrationIds: ['archi-org', 'irs-bmf', 'propublica-990', 'hrsa-uds', 'aha-hospitals', 'npi-registry', 'census-tiger'],
    status: 'live',
  },
  {
    slug: 'policy-tracker',
    name: 'Health Equity Policy Tracker',
    sourceCandidate: 133,
    tag: 'P',
    lane: 2,
    description: 'Monitor local, state, and federal policy developments relevant to ARCHI priorities.',
    integrationIds: ['congress-gov', 'federal-register', 'legiscan', 'medicaid-gov'],
    status: 'live',
  },
  {
    slug: 'publication-atlas',
    name: 'Publication & Impact Atlas',
    sourceCandidate: 231,
    tag: 'P',
    lane: 2,
    description: 'Map ARCHI-related publications, topics, authors, funders, and citations.',
    integrationIds: ['pubmed', 'crossref', 'open-alex', 'nih-reporter'],
    status: 'live',
  },
  {
    slug: 'funding-radar',
    name: 'Funding Opportunity Radar',
    sourceCandidate: 85,
    tag: 'P',
    lane: 2,
    description: 'Track relevant public and philanthropic funding opportunities, scored against ARCHI fit.',
    integrationIds: ['grants-gov', 'usaspending', 'nih-reporter', 'propublica-990'],
    status: 'live',
  },
  {
    slug: 'knowledge-copilot',
    name: 'Public ARCHI Knowledge Copilot',
    sourceCandidate: 217,
    tag: 'P',
    lane: 2,
    description: 'Answer questions strictly from an allowlisted, cited public ARCHI knowledge base.',
    integrationIds: ['archi-org', 'vectorize-rag', 'llm-gateway'],
    status: 'shell',
  },
  {
    slug: 'no-wrong-door',
    name: 'Synthetic No-Wrong-Door Navigator',
    sourceCandidate: 26,
    tag: 'P',
    lane: 2,
    description: 'Demonstrate routing synthetic residents to bundled services without using real cases.',
    integrationIds: ['synthea', 'prapare', 'open-referral', 'api-211'],
    status: 'shell',
  },
  {
    slug: 'referral-tracker',
    name: 'Closed-Loop Referral Tracker',
    sourceCandidate: 30,
    tag: 'I/S',
    lane: 4,
    description: 'Follow referrals from initiation through receipt, delivery, and resolution (synthetic data).',
    integrationIds: ['fhir', 'icd-10', 'loinc', 'snomed', 'open-referral', 'unite-us'],
    status: 'shell',
  },
  {
    slug: 'chw-certification',
    name: 'CHW Certification Navigator',
    sourceCandidate: 40,
    tag: 'P',
    lane: 3,
    description: 'Guide CHW candidates through Georgia certification requirements and approved resources.',
    integrationIds: ['chw-certification', 'chw-curriculum', 'medicaid-gov'],
    status: 'shell',
  },
  {
    slug: 'hypertension-equity',
    name: 'Hypertension Equity Data Explorer',
    sourceCandidate: 118,
    tag: 'P',
    lane: 3,
    description: 'Present aggregate hypertension disparities and relevant social conditions.',
    integrationIds: ['million-hearts', 'aha-heart', 'cdc-hypertension', 'cdc-places', 'census-tiger'],
    status: 'shell',
  },
  {
    slug: 'climate-health',
    name: 'Climate & Health Preparedness Map',
    sourceCandidate: 213,
    tag: 'P/I',
    lane: 3,
    description: 'Connect heat, air quality, housing, infrastructure, and vulnerable populations.',
    integrationIds: ['noaa-climate', 'epa-airnow', 'cdc-heat', 'epa-ejscreen', 'census-tiger'],
    status: 'live',
  },
  {
    slug: 'governance-studio',
    name: 'Governance & Provenance Studio',
    sourceCandidate: 203,
    tag: 'P/I',
    lane: 4,
    description: 'Algorithmic impact assessment builder + data provenance explorer + meeting prep.',
    integrationIds: ['nist-ai-rmf', 'data-lineage', 'calendar-api', 'email-api'],
    status: 'shell',
  },
];

export const PROTOTYPES_BY_SLUG = Object.fromEntries(
  PROTOTYPES.map((p) => [p.slug, p]),
);
