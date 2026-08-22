// PubMed / MEDLINE — biomedical literature search via NLM E-utilities.
// Public Domain. https://www.ncbi.nlm.nih.gov/books/NBK25501/

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface PubMedRecord {
  pmid: string;
  title: string;
  authors: string[];
  journal: string;
  pubDate: string;
  abstract?: string;
  doi?: string;
}

export const pubmed: Integration<PubMedRecord[]> = {
  id: 'pubmed',
  name: 'PubMed / MEDLINE',
  domain: 'F',
  description: 'Biomedical literature search — NLM E-utilities.',
  license: 'Public Domain (NLM)',
  needsServerProxy: true,
  homeUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK25501/',
  async fetch(params) {
    const res = await callIntegration('pubmed', params, true);
    if (!res.ok) throw new Error(`pubmed: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<PubMedRecord[]>;
  },
};
