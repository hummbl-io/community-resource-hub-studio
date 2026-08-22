// Federal Register — proposed and final federal regulations.
// Public Domain (NARA). https://www.federalregister.gov/developers/api

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface FederalRegisterRecord {
  documentNumber: string;
  title: string;
  type: string;
  agency: string;
  publicationDate: string;
  abstract: string;
  htmlUrl: string;
  president?: string;
  topics: string[];
}

export const federalRegister: Integration<FederalRegisterRecord[]> = {
  id: 'federal-register',
  name: 'Federal Register API',
  domain: 'E',
  description: 'Proposed and final federal regulations — health, housing, environment.',
  license: 'Public Domain (NARA)',
  needsServerProxy: true,
  homeUrl: 'https://www.federalregister.gov/developers/api',
  async fetch(params) {
    const res = await callIntegration('federal-register', params, true);
    if (!res.ok) throw new Error(`federal-register: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<FederalRegisterRecord[]>;
  },
};
