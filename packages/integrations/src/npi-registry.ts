// NPI Registry — National Provider Identifier, clinicians and facilities.
// Public Domain (CMS). https://npiregistry.cms.hhs.gov/

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface NpiRecord {
  npi: string;
  name: string;
  credential: string;
  taxonomy: string;
  city: string;
  state: string;
  address: string;
  phone?: string;
  enumerationDate: string;
}

export const npiRegistry: Integration<NpiRecord[]> = {
  id: 'npi-registry',
  name: 'NPI Registry',
  domain: 'D',
  description: 'National Provider Identifier — clinicians and facilities.',
  license: 'Public Domain (CMS)',
  needsServerProxy: true,
  homeUrl: 'https://npiregistry.cms.hhs.gov/',
  async fetch(params) {
    const res = await callIntegration('npi-registry', params, true);
    if (!res.ok) throw new Error(`npi-registry: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<NpiRecord[]>;
  },
};
