// NIH RePORTER — federally funded research projects.
// Public Domain. https://api.reporter.nih.gov/

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface NihReporterRecord {
  projectId: string;
  title: string;
  piNames: string[];
  institution: string;
  agency: string;
  fiscalYear: number;
  awardAmount: number;
  abstract: string;
  startDate: string;
  endDate: string;
  state: string;
}

export const nihReporter: Integration<NihReporterRecord[]> = {
  id: 'nih-reporter',
  name: 'NIH RePORTER',
  domain: 'F',
  description: 'Federally funded research projects — PI, institution, abstract, funding.',
  license: 'Public Domain (NIH)',
  needsServerProxy: true,
  homeUrl: 'https://api.reporter.nih.gov/',
  async fetch(params) {
    const res = await callIntegration('nih-reporter', params, true);
    if (!res.ok) throw new Error(`nih-reporter: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<NihReporterRecord[]>;
  },
};
