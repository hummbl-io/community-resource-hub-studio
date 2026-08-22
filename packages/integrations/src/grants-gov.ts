// Grants.gov — federal grant opportunities.
// Public Domain. https://www.grants.gov/developers

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface GrantsGovRecord {
  id: string;
  title: string;
  agency: string;
  status: string;
  postDate: string;
  closeDate: string;
  fundingCeiling: number;
  docNumber: string;
}

export const grantsGov: Integration<GrantsGovRecord[]> = {
  id: 'grants-gov',
  name: 'Grants.gov API',
  domain: 'G',
  description: 'Federal grant opportunities — eligibility, deadlines, funding.',
  license: 'Public Domain (HHS)',
  needsServerProxy: true,
  homeUrl: 'https://www.grants.gov/developers',
  async fetch(params) {
    const res = await callIntegration('grants-gov', params, true);
    if (!res.ok) throw new Error(`grants-gov: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<GrantsGovRecord[]>;
  },
};
