// Crossref — DOI metadata for publications, authors, funders.
// Open. https://api.crossref.org/

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface CrossrefRecord {
  doi: string;
  title: string;
  authors: string[];
  journal: string;
  pubDate: string;
  citedByCount: number;
  abstract?: string;
}

export const crossref: Integration<CrossrefRecord[]> = {
  id: 'crossref',
  name: 'Crossref',
  domain: 'F',
  description: 'DOI metadata — publications, authors, funders, citations.',
  license: 'Open (Crossref)',
  needsServerProxy: true,
  homeUrl: 'https://api.crossref.org/',
  async fetch(params) {
    const res = await callIntegration('crossref', params, true);
    if (!res.ok) throw new Error(`crossref: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<CrossrefRecord[]>;
  },
};
