// Integration registry — single source of truth for every external system
// the prototype suite talks to. The coverage matrix auto-generates from this
// plus the per-prototype manifests.

import type { Integration, IntegrationDomain } from './types';
import { censusAcs } from './census-acs';
import { cdcPlaces } from './cdc-places';
import { countyHealthRankings } from './county-health-rankings';
import { gaDphOasis } from './ga-dph-oasis';
import { censusTiger } from './census-tiger';
import { pubmed } from './pubmed';
import { crossref } from './crossref';
import { openAlex } from './open-alex';
import { nihReporter } from './nih-reporter';
import { grantsGov } from './grants-gov';
import { federalRegister } from './federal-register';
import { propublica990 } from './propublica-990';
import { npiRegistry } from './npi-registry';
import { noaaClimate } from './noaa-climate';
import { epaAirNow } from './epa-airnow';
import { blsEmployment } from './bls-employment';
import {
  hudHousing, epaEjscreen, usdaFoodAccess,
  fhir, icd10, loinc, snomed, prapare,
  openReferral, api211, findhelp, uniteUs,
  archiOrg, irsBmf, hrsaUds, ahaHospitals,
  congressGov, legiScan, medicaidGov,
  usaspending,
  synthea,
  llmGateway, vectorizeRag,
  emailApi, calendarApi,
  millionHearts, ahaHeart, cdcHypertension,
  chwCertification, chwCurriculum,
  cdcHeat,
  nistAiRmf, dataLineage,
} from './stubs';

export const INTEGRATIONS: Integration[] = [
  // A — Public health & SDOH data
  censusAcs, cdcPlaces, countyHealthRankings, gaDphOasis,
  hudHousing, blsEmployment, epaEjscreen, usdaFoodAccess,
  // B — Health data standards
  fhir, icd10, loinc, snomed, prapare,
  // C — Social care standards & platforms
  openReferral, api211, findhelp, uniteUs,
  // D — Partner/organizational data
  archiOrg, irsBmf, propublica990, hrsaUds, ahaHospitals, npiRegistry,
  // E — Policy & legislative
  congressGov, federalRegister, legiScan, medicaidGov,
  // F — Academic & publication
  pubmed, crossref, openAlex, nihReporter,
  // G — Grants & funding
  grantsGov, usaspending,
  // H — Geographic/GIS
  censusTiger,
  // I — Synthetic data
  synthea,
  // J — AI/LLM
  llmGateway, vectorizeRag,
  // K — Communications & calendar
  emailApi, calendarApi,
  // L — Hypertension-specific
  millionHearts, ahaHeart, cdcHypertension,
  // M — CHW workforce
  chwCertification, chwCurriculum,
  // O — Climate & environment
  noaaClimate, epaAirNow, cdcHeat,
  // N — Governance & audit
  nistAiRmf, dataLineage,
];

export const INTEGRATIONS_BY_ID = Object.fromEntries(
  INTEGRATIONS.map((i) => [i.id, i]),
);

export function integrationsByDomain(domain: IntegrationDomain): Integration[] {
  return INTEGRATIONS.filter((i) => i.domain === domain);
}

export const ALL_DOMAINS = Object.keys(
  Object.fromEntries(INTEGRATIONS.map((i) => [i.domain, true])),
) as IntegrationDomain[];
