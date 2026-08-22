// HSDS (Human Services Data Specification) core types.
// Aligned with OpenReferral 3.0 — https://docs.openreferral.org/en/latest/hsds/schema_reference.html
// Simplified for MVP: we flatten service_at_location into a single searchable record,
// but keep the HSDS field names so the data is interoperable and upgradeable.

export type ServiceStatus = 'active' | 'inactive' | 'defunct' | 'temporarily_closed';

export type ResourceCategory =
  | 'food'
  | 'healthcare'
  | 'housing'
  | 'money_benefits'
  | 'mental_health_crisis'
  | 'family_kids';

export const CATEGORY_LABELS: Record<ResourceCategory, string> = {
  food: 'Food',
  healthcare: 'Healthcare',
  housing: 'Housing',
  money_benefits: 'Money & Benefits',
  mental_health_crisis: 'Mental Health & Crisis',
  family_kids: 'Family & Kids',
};

export const CATEGORY_ICONS: Record<ResourceCategory, string> = {
  food: '🍎',
  healthcare: '🏥',
  housing: '🏠',
  money_benefits: '💵',
  mental_health_crisis: '🧠',
  family_kids: '👨‍👩‍👧',
};

// Sub-category chips shown under each category on the results screen.
export const SUBCATEGORIES: Record<ResourceCategory, string[]> = {
  food: ['Food pantry', 'Hot meals', 'SNAP enrollment', 'WIC', 'Senior meals'],
  healthcare: ['Free clinic', 'Sliding scale', 'Dental', 'Mental health care', 'Prescriptions'],
  housing: ['Emergency shelter', 'Transitional housing', 'Rent assistance', 'Homeless services'],
  money_benefits: ['Medicaid enrollment', 'SNAP/Food stamps', 'TANF', 'Utility assistance', 'SSI/SSDI', 'Tax prep', 'Furniture', 'Re-entry'],
  mental_health_crisis: ['Crisis line', 'Substance use', 'Domestic violence', 'Suicide prevention'],
  family_kids: ['Childcare', 'After school', 'Parenting support', 'Youth services', 'Diapers/formula', 'Early intervention', 'Legal services'],
};

export interface Address {
  address_1: string;
  address_2?: string;
  city: string;
  state: string;       // 2-letter
  postal_code: string;
}

export interface Phone {
  number: string;       // E.164-ish, e.g. "+1-404-555-1234" or "404-555-1234"
  service_type?: string; // 'voice', 'text', 'fax', 'tty'
  description?: string;
}

export interface ScheduleEntry {
  // Simplified from HSDS RFC5545 RRULES for the MVP.
  weekday: number;      // 0=Sun ... 6=Sat
  opens_at: string;     // "HH:MM" 24h
  closes_at: string;    // "HH:MM" 24h
}

export interface ResourceRecord {
  // HSDS service fields
  id: string;
  name: string;
  alternate_name?: string;
  description: string;
  status: ServiceStatus;
  application_process?: string;      // "what to bring / how to get started"
  fees_description?: string;
  eligibility_description?: string;
  minimum_age?: number;
  maximum_age?: number;
  url?: string;
  email?: string;
  languages?: string[];              // e.g. ['en', 'es']

  // Our taxonomy (HSDS attribute extension)
  category: ResourceCategory;
  subcategory?: string;              // one of SUBCATEGORIES[category]

  // HSDS organization (denormalized for MVP)
  organization_name: string;
  organization_description?: string;
  organization_website?: string;
  organization_tax_status?: string;  // e.g. "501(c)(3)"

  // HSDS location (denormalized)
  address: Address;
  latitude: number;
  longitude: number;
  location_type?: 'physical' | 'virtual';
  accessibility?: string[];          // e.g. ['wheelchair', 'public_transport']

  // HSDS phones + schedules (denormalized)
  phones: Phone[];
  schedule?: ScheduleEntry[];        // empty/missing = call to confirm

  // Provenance / verification — the honesty layer
  verified_date: string;             // ISO date when a human last checked
  source_url: string;                // where the info came from
  verification_status: 'verified' | 'needs_verification' | 'outdated';
  // Live-enrichment badges (filled at runtime, not in seed data)
  npi_verified?: boolean;
  propublica_verified?: boolean;
}

export interface ResourceDataset {
  resources: ResourceRecord[];
  generated_at: string;
  source: string;
  license: string;
}
