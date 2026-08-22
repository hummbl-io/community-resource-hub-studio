// OpenAlex — open scholarly graph: works, authors, institutions, concepts.
// Open. https://docs.openalex.org/

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface OpenAlexRecord {
  id: string;
  title: string;
  authors: string[];
  institutions: string[];
  pubDate: string;
  citedByCount: number;
  doi?: string;
  concepts: string[];
  openAccess: boolean;
}

export const openAlex: Integration<OpenAlexRecord[]> = {
  id: 'open-alex',
  name: 'OpenAlex',
  domain: 'F',
  description: 'Open scholarly graph — works, authors, institutions, concepts.',
  license: 'Open (OpenAlex)',
  needsServerProxy: true,
  homeUrl: 'https://docs.openalex.org/',
  async fetch(params) {
    const res = await callIntegration('open-alex', params, true);
    if (!res.ok) throw new Error(`open-alex: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<OpenAlexRecord[]>;
  },
};
