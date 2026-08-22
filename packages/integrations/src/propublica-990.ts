// ProPublica Nonprofit Explorer — IRS 990 filings, nonprofit registry.
// Open. https://projects.propublica.org/nonprofits/

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface ProPublicaRecord {
  ein: string;
  name: string;
  city: string;
  state: string;
  nteeCode: string;
  nteeDesc: string;
  subsection: string;
  assets: number;
  income: number;
  filingRequired: boolean;
}

export const propublica990: Integration<ProPublicaRecord[]> = {
  id: 'propublica-990',
  name: 'ProPublica Nonprofit Explorer',
  domain: 'D',
  description: 'IRS 990 filings — revenue, expenses, grants, executive compensation.',
  license: 'Open (ProPublica)',
  needsServerProxy: true,
  homeUrl: 'https://projects.propublica.org/nonprofits/',
  async fetch(params) {
    const res = await callIntegration('propublica-990', params, true);
    if (!res.ok) throw new Error(`propublica-990: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<ProPublicaRecord[]>;
  },
};
