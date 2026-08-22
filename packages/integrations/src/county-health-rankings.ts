// County Health Rankings & Roadmaps — annual county health snapshot.
// Public download. https://www.countyhealthrankings.org/

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface ChrRecord {
  fips: string;
  state: string;
  county: string;
  measure: string;        // e.g. "Premature Death", "Adult Obesity"
  rawValue: number;
  rankedValue?: number;
  dataReleaseYear: string;
}

export const countyHealthRankings: Integration<ChrRecord[]> = {
  id: 'county-health-rankings',
  name: 'County Health Rankings & Roadmaps',
  domain: 'A',
  description: 'Annual county-level health factors and outcomes rankings — premature death, obesity, uninsured, primary care, air pollution, etc.',
  license: 'CC BY-NC-SA 4.0 (County Health Rankings)',
  needsServerProxy: true,
  homeUrl: 'https://www.countyhealthrankings.org/',
  async fetch(params) {
    const res = await callIntegration('county-health-rankings', params, true);
    if (!res.ok) throw new Error(`county-health-rankings: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<ChrRecord[]>;
  },
};
