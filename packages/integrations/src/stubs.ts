// Stub integrations — real metadata + a fetch that surfaces "not yet wired"
// so the coverage matrix and index work immediately. Each stub gets a real
// fetch implementation when its prototype is built out.

import type { Integration, IntegrationResult } from './types';

function stub(
  id: string,
  name: string,
  domain: Integration['domain'],
  description: string,
  license: string,
  homeUrl: string,
): Integration {
  return {
    id, name, domain, description, license,
    needsServerProxy: true,
    homeUrl,
    async fetch() {
      throw new NotWiredError(id);
    },
  };
}

export class NotWiredError extends Error {
  constructor(public readonly integrationId: string) {
    super(`Integration "${integrationId}" is registered but not yet wired to its live source.`);
    this.name = 'NotWiredError';
  }
}

// A — Public health & SDOH data (flagship ones live in their own files)
export const hudHousing = stub('hud-housing', 'HUD Housing', 'A',
  'Housing burden, HUD-assisted housing, USPS tract crosswalk.', 'Public Domain (HUD)',
  'https://www.huduser.gov/portal/datasets.html');
export const blsEmployment = stub('bls-employment', 'BLS Employment', 'A',
  'Employment, wages, labor force by area.', 'Public Domain (BLS)',
  'https://www.bls.gov/developers.htm');
export const epaEjscreen = stub('epa-ejscreen', 'EPA EJScreen', 'A',
  'Environmental justice indexes — air pollution, superfund proximity, lead paint.', 'Public Domain (EPA)',
  'https://www.epa.gov/ejscreen');
export const usdaFoodAccess = stub('usda-food-access', 'USDA Food Access', 'A',
  'Food access research atlas — low-income low-access tracts (food deserts).', 'Public Domain (USDA)',
  'https://www.ers.usda.gov/data-products/food-access-research-atlas/');

// B — Health data standards
export const fhir = stub('fhir', 'HL7 FHIR R4', 'B',
  'Fast Healthcare Interoperability Resources — Patient, Encounter, Observation, Condition.', 'Open (HL7)',
  'https://hl7.org/fhir/R4/');
export const icd10 = stub('icd-10', 'ICD-10-CM', 'B',
  'Diagnosis code lookup and validation.', 'Public (CDC/NCHS)',
  'https://www.cdc.gov/nchs/icd/icd-10-cm.htm');
export const loinc = stub('loinc', 'LOINC', 'B',
  'Lab/observation code lookup.', 'Open (Regenstrief)',
  'https://loinc.org/');
export const snomed = stub('snomed', 'SNOMED CT', 'B',
  'Clinical terminology lookup (US edition).', 'Open (NLM)',
  'https://www.nlm.nih.gov/healthit/snomedct/index.html');
export const prapare = stub('prapare', 'PRAPARE', 'B',
  'Protocol for Responding to & Assessing Social Needs — screening tool + codes.', 'Public (NAQC)',
  'https://prapare.org/');

// C — Social care standards & platforms
export const openReferral = stub('open-referral', 'Open Referral HSDS', 'C',
  'Human Services Data Specification — standardized community resource directory.', 'Open (Open Referral)',
  'https://openreferral.org/');
export const api211 = stub('api-211', '211 API', 'C',
  'Georgia 211 resource directory — services, eligibility, locations.', 'Varies (211)',
  'https://www.211.org/');
export const findhelp = stub('findhelp', 'findhelp (Aunt Bertha)', 'C',
  'Social care search and closed-loop referral platform.', 'Proprietary (findhelp)',
  'https://company.findhelp.com/');
export const uniteUs = stub('unite-us', 'Unite Us', 'C',
  'Closed-loop referral network — send, track, close the loop.', 'Proprietary (Unite Us)',
  'https://uniteus.com/');

// D — Partner/organizational data
export const archiOrg = stub('archi-org', 'ARCHI Website', 'D',
  'archicollaborative.org — partner roster, program descriptions, initiative pages.', 'Public (ARCHI)',
  'https://www.archicollaborative.org/');
export const irsBmf = stub('irs-bmf', 'IRS Business Master File', 'D',
  'Nonprofit organization registry — EO status, assets, classification.', 'Public Domain (IRS)',
  'https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf');
export const propublica990 = stub('propublica-990', 'ProPublica Nonprofit Explorer', 'D',
  'IRS 990 filings — revenue, expenses, grants, executive compensation.', 'Open (ProPublica)',
  'https://projects.propublica.org/nonprofits/');
export const hrsaUds = stub('hrsa-uds', 'HRSA UDS', 'D',
  'Uniform Data System — FQHC / community health center service & patient data.', 'Public Domain (HRSA)',
  'https://data.hrsa.gov/');
export const ahaHospitals = stub('aha-hospitals', 'AHA Annual Survey', 'D',
  'American Hospital Association — hospital characteristics, services, staffing.', 'Licensed (AHA)',
  'https://www.ahadata.com/');
export const npiRegistry = stub('npi-registry', 'NPI Registry', 'D',
  'National Provider Identifier — clinicians and facilities.', 'Public Domain (CMS)',
  'https://npiregistry.cms.hhs.gov/');

// E — Policy & legislative
export const congressGov = stub('congress-gov', 'Congress.gov API', 'E',
  'Federal legislation — bills, cosponsors, actions, text.', 'Public Domain (Library of Congress)',
  'https://api.congress.gov/');
export const federalRegister = stub('federal-register', 'Federal Register API', 'E',
  'Proposed and final federal regulations — health, housing, environment.', 'Public Domain (NARA)',
  'https://www.federalregister.gov/developers/api');
export const legiScan = stub('legiscan', 'LegiScan API', 'E',
  'State legislation — Georgia General Assembly bills and status.', 'Open (LegiScan)',
  'https://legiscan.com/legiscan-api');
export const medicaidGov = stub('medicaid-gov', 'Medicaid.gov', 'E',
  'State Plan Amendments, waivers, CHW reimbursement policy.', 'Public Domain (CMS)',
  'https://www.medicaid.gov/');

// F — Academic & publication
export const pubmed = stub('pubmed', 'PubMed / MEDLINE', 'F',
  'Biomedical literature search — NLM E-utilities.', 'Public Domain (NLM)',
  'https://www.ncbi.nlm.nih.gov/books/NBK25501/');
export const crossref = stub('crossref', 'Crossref', 'F',
  'DOI metadata — publications, authors, funders, citations.', 'Open (Crossref)',
  'https://api.crossref.org/');
export const openAlex = stub('open-alex', 'OpenAlex', 'F',
  'Open scholarly graph — works, authors, institutions, concepts.', 'Open (OpenAlex)',
  'https://docs.openalex.org/');
export const nihReporter = stub('nih-reporter', 'NIH RePORTER', 'F',
  'Federally funded research projects — PI, institution, abstract, funding.', 'Public Domain (NIH)',
  'https://api.reporter.nih.gov/');

// G — Grants & funding
export const grantsGov = stub('grants-gov', 'Grants.gov API', 'G',
  'Federal grant opportunities — eligibility, deadlines, funding.', 'Public Domain (HHS)',
  'https://www.grants.gov/developers');
export const usaspending = stub('usaspending', 'USAspending.gov API', 'G',
  'Federal spending — awards, recipients, locations.', 'Public Domain (Treasury)',
  'https://api.usaspending.gov/');

// I — Synthetic data
export const synthea = stub('synthea', 'Synthea', 'I',
  'Synthetic FHIR patients — realistic, non-PHI records for demos.', 'Open (MITRE, Apache 2.0)',
  'https://synthetichealth.github.io/synthea/');

// J — AI/LLM
export const llmGateway = stub('llm-gateway', 'AI Gateway (LLM)', 'J',
  'LLM inference via Cloudflare AI Gateway — copilots, agents, summarization.', 'Metered (Cloudflare)',
  'https://developers.cloudflare.com/ai-gateway/');
export const vectorizeRag = stub('vectorize-rag', 'Vectorize RAG', 'J',
  'Embedding + retrieval over ARCHI knowledge base (384-dim, cosine).', 'Metered (Cloudflare)',
  'https://developers.cloudflare.com/vectorize/');

// K — Communications & calendar
export const emailApi = stub('email-api', 'Email API', 'K',
  'Send newsletter, follow-ups, briefings via email gateway.', 'Service (Cloudflare Email / Resend)',
  'https://developers.cloudflare.com/email-routing/');
export const calendarApi = stub('calendar-api', 'Calendar API', 'K',
  'Google / Outlook calendar — meeting prep, scheduling, availability.', 'Service (Google / Microsoft)',
  'https://developers.google.com/calendar/api/guides/overview');

// L — Hypertension-specific
export const millionHearts = stub('million-hearts', 'Million Hearts', 'L',
  'CDC/CMS initiative — hypertension control, ABCS, community resources.', 'Public Domain (CDC/CMS)',
  'https://millionhearts.hhs.gov/');
export const ahaHeart = stub('aha-heart', 'American Heart Association', 'L',
  'Cardiovascular guidelines, statistics, community programs.', 'Public (AHA)',
  'https://www.heart.org/');
export const cdcHypertension = stub('cdc-hypertension', 'CDC Hypertension Data', 'L',
  'Hypertension prevalence, control rates, disparities.', 'Public Domain (CDC)',
  'https://www.cdc.gov/bloodpressure/');

// M — CHW workforce
export const chwCertification = stub('chw-certification', 'GA CHW Certification', 'M',
  'Georgia DPH CHW certification registry — status, requirements, renewals.', 'Public Domain (GA DPH)',
  'https://dph.georgia.gov/');
export const chwCurriculum = stub('chw-curriculum', 'CHW Curriculum (ASTHO/CDC)', 'M',
  'Core competencies, training resources, career-ladder mapping.', 'Public Domain (ASTHO/CDC)',
  'https://www.astho.org/');

// O — Climate & environment
export const noaaClimate = stub('noaa-climate', 'NOAA Climate Data', 'O',
  'Historical climate observations — temperature, precipitation, extremes.', 'Public Domain (NOAA)',
  'https://www.ncdc.noaa.gov/cdo-web/');
export const epaAirNow = stub('epa-airnow', 'EPA AirNow', 'O',
  'Real-time and forecast air quality index by location.', 'Public Domain (EPA)',
  'https://www.airnow.gov/');
export const cdcHeat = stub('cdc-heat', 'CDC Heat & Health', 'O',
  'Heat vulnerability index, heat-related illness, climate & health outlook.', 'Public Domain (CDC)',
  'https://www.cdc.gov/climateandhealth/');

// N — Governance & audit
export const nistAiRmf = stub('nist-ai-rmf', 'NIST AI RMF', 'N',
  'AI Risk Management Framework — algorithmic impact assessment scaffold.', 'Public Domain (NIST)',
  'https://www.nist.gov/itl/ai-risk-management-framework');
export const dataLineage = stub('data-lineage', 'Data Lineage', 'N',
  'OpenLineage-style lineage — trace every chart/claim to source + transformation.', 'Open (OpenLineage)',
  'https://openlineage.io/');
