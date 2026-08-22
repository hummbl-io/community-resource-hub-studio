// Integration library — the shared asset across all 14 prototypes.
// Uniform interface: every external system speaks the same shape.

export type IntegrationDomain =
  | 'A' // Public health & SDOH data
  | 'B' // Health data standards
  | 'C' // Social care standards & platforms
  | 'D' // Partner/organizational data
  | 'E' // Policy & legislative
  | 'F' // Academic & publication
  | 'G' // Grants & funding
  | 'H' // Geographic/GIS
  | 'I' // Synthetic data
  | 'J' // AI/LLM
  | 'K' // Communications & calendar
  | 'L' // Hypertension-specific
  | 'M' // CHW workforce
  | 'N' // Governance & audit
  | 'O'; // Climate & environment

export const DOMAIN_LABELS: Record<IntegrationDomain, string> = {
  A: 'Public health & SDOH data',
  B: 'Health data standards',
  C: 'Social care standards & platforms',
  D: 'Partner/organizational data',
  E: 'Policy & legislative',
  F: 'Academic & publication',
  G: 'Grants & funding',
  H: 'Geographic/GIS',
  I: 'Synthetic data',
  J: 'AI/LLM',
  K: 'Communications & calendar',
  L: 'Hypertension-specific',
  M: 'CHW workforce',
  N: 'Governance & audit',
  O: 'Climate & environment',
};

export interface Provenance {
  source: string;          // human-readable source name, e.g. "Census ACS 5-Year (2022)"
  fetchedAt: string;       // ISO 8601 — when we called the source
  sourceUrl?: string;      // original API URL or dataset landing page
  license?: string;        // e.g. "Public Domain", "CC-BY", "Open Data Commons"
  citation?: string;       // recommended citation string
}

export interface Freshness {
  observedAt: string;      // ISO 8601 — when the observed data was current
  sourceUpdated?: string;  // ISO 8601 — when the source last updated this dataset
  ttlSeconds: number;      // suggested cache TTL
}

export interface IntegrationResult<T = unknown> {
  data: T;
  provenance: Provenance;
  freshness: Freshness;
}

export interface FetchParams {
  [key: string]: string | number | undefined;
}

export interface Integration<T = unknown> {
  id: string;                          // kebab-case unique id, e.g. 'census-acs'
  name: string;                        // display name
  domain: IntegrationDomain;
  description: string;
  license: string;
  needsServerProxy: boolean;           // true if requires API key or CORS proxy
  homeUrl: string;                     // docs or landing page
  fetch: (params: FetchParams) => Promise<IntegrationResult<T>>;
}

// Helper: call through the Pages Function proxy when a key is needed,
// or directly from the client when the API is keyless and CORS-permissive.
export async function callIntegration(
  integrationId: string,
  params: FetchParams,
  needsServerProxy: boolean,
): Promise<Response> {
  const qs = new URLSearchParams({ id: integrationId });
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) qs.set(k, String(v));
  }
  return fetch(`/api/integrations?${qs}`);
}
