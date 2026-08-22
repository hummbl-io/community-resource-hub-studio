// Coverage matrix — auto-generates from prototype manifests + integration registry.
// This is the build-time check that proves 100% integration coverage.

import { INTEGRATIONS, INTEGRATIONS_BY_ID, ALL_DOMAINS } from '@hummbl/integrations';
import { PROTOTYPES } from './manifests';
import type { IntegrationDomain } from '@hummbl/integrations';
import { DOMAIN_LABELS } from '@hummbl/integrations';

export interface CoverageCell {
  integrationId: string;
  integrationName: string;
  domain: IntegrationDomain;
  coveredBy: string[];  // prototype slugs
  isStubbed: boolean;   // true = integration registered but fetch not yet wired
}

export interface DomainCoverage {
  domain: IntegrationDomain;
  label: string;
  integrations: CoverageCell[];
  coveredCount: number;
  totalCount: number;
  wiredCount: number;   // covered + fetch wired (not stub)
}

export function buildCoverageMatrix(): {
  byDomain: DomainCoverage[];
  totals: { integrations: number; covered: number; wired: number; domains: number; domainsFullyCovered: number };
  orphans: string[];    // integration ids with no prototype covering them
} {
  const byDomain: DomainCoverage[] = ALL_DOMAINS.map((domain) => {
    const integrations = INTEGRATIONS.filter((i) => i.domain === domain).map((i) => {
      const coveredBy = PROTOTYPES
        .filter((p) => p.integrationIds.includes(i.id))
        .map((p) => p.slug);
      return {
        integrationId: i.id,
        integrationName: i.name,
        domain,
        coveredBy,
        isStubbed: i.fetch.name === 'fetch' && i.fetch.toString().includes('NotWiredError'),
      } as CoverageCell;
    });
    return {
      domain,
      label: DOMAIN_LABELS[domain],
      integrations,
      coveredCount: integrations.filter((c) => c.coveredBy.length > 0).length,
      totalCount: integrations.length,
      wiredCount: integrations.filter((c) => c.coveredBy.length > 0 && !c.isStubbed).length,
    } as DomainCoverage;
  });

  const orphans = INTEGRATIONS
    .filter((i) => !PROTOTYPES.some((p) => p.integrationIds.includes(i.id)))
    .map((i) => i.id);

  const totals = {
    integrations: INTEGRATIONS.length,
    covered: INTEGRATIONS.filter((i) => PROTOTYPES.some((p) => p.integrationIds.includes(i.id))).length,
    wired: INTEGRATIONS.filter((i) => {
      const covered = PROTOTYPES.some((p) => p.integrationIds.includes(i.id));
      const isStub = i.fetch.toString().includes('NotWiredError');
      return covered && !isStub;
    }).length,
    domains: ALL_DOMAINS.length,
    domainsFullyCovered: byDomain.filter((d) => d.coveredCount === d.totalCount).length,
  };

  return { byDomain, totals, orphans };
}
