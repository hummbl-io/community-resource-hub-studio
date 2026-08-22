// Census ACS 5-Year — demographics, poverty, education, housing burden by county/tract.
// Public API, keyless for basic tables. https://www.census.gov/data/developers/data-sets/acs-5year.html

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface AcsRecord {
  geoId: string;          // FIPS code
  geoName: string;        // e.g. "Fulton County, Georgia"
  totalPopulation?: number;
  povertyRate?: number;       // % below poverty
  medianHouseholdIncome?: number;
  bachelorOrHigher?: number;  // % age 25+
  housingBurden?: number;     // % housing cost >= 30% income
  uninsured?: number;         // % under 65
}

export const censusAcs: Integration<AcsRecord[]> = {
  id: 'census-acs',
  name: 'Census ACS 5-Year',
  domain: 'A',
  description: 'American Community Survey 5-Year estimates — demographics, poverty, education, housing burden, insurance by county/tract.',
  license: 'Public Domain (U.S. Census Bureau)',
  needsServerProxy: true,
  homeUrl: 'https://www.census.gov/data/developers/data-sets/acs-5year.html',
  async fetch(params) {
    const res = await callIntegration('census-acs', params, true);
    if (!res.ok) throw new Error(`census-acs: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<AcsRecord[]>;
  },
};
