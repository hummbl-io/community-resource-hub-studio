// BLS Employment — Bureau of Labor Statistics time series.
// Public Domain. https://api.bls.gov/

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface BlsRecord {
  seriesId: string;
  seriesTitle: string;
  value: number;
  period: string;
  periodName: string;
  year: string;
}

export const blsEmployment: Integration<BlsRecord[]> = {
  id: 'bls-employment',
  name: 'BLS Employment',
  domain: 'A',
  description: 'Employment, wages, labor force by area.',
  license: 'Public Domain (BLS)',
  needsServerProxy: true,
  homeUrl: 'https://api.bls.gov/',
  async fetch(params) {
    const res = await callIntegration('bls-employment', params, true);
    if (!res.ok) throw new Error(`bls-employment: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<BlsRecord[]>;
  },
};
