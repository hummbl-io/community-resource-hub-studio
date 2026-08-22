// Georgia DPH OASIS — Georgia Online Analytical Statistical Information System.
// Public web tool / data portal. https://oasis.state.ga.us/

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface OasisRecord {
  indicator: string;
  county: string;
  year: string;
  value: number;
  unit: string;           // 'rate', 'count', 'percent'
  population?: number;
}

export const gaDphOasis: Integration<OasisRecord[]> = {
  id: 'ga-dph-oasis',
  name: 'GA DPH OASIS',
  domain: 'A',
  description: 'Georgia Department of Public Health — vital statistics, hospital discharges, ER visits, cancer registry by county.',
  license: 'Public Domain (GA DPH)',
  needsServerProxy: true,
  homeUrl: 'https://oasis.state.ga.us/',
  async fetch(params) {
    const res = await callIntegration('ga-dph-oasis', params, true);
    if (!res.ok) throw new Error(`ga-dph-oasis: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<OasisRecord[]>;
  },
};
