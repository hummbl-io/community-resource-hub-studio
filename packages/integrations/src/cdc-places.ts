// CDC PLACES — chronic disease prevalence at census tract / ZIP / county level.
// Public GIS/CSV. https://www.cdc.gov/places/

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface PlacesRecord {
  geoId: string;
  geoName: string;
  measure: string;        // e.g. "High Blood Pressure"
  measureId: string;
  value: number;          // crude prevalence %
  lowCI?: number;
  highCI?: number;
  year: string;
}

export const cdcPlaces: Integration<PlacesRecord[]> = {
  id: 'cdc-places',
  name: 'CDC PLACES',
  domain: 'A',
  description: 'Chronic disease prevalence (hypertension, diabetes, CHD, obesity, etc.) at census tract / ZIP / county — modelled BRFSS.',
  license: 'Public Domain (CDC)',
  needsServerProxy: true,
  homeUrl: 'https://www.cdc.gov/places/',
  async fetch(params) {
    const res = await callIntegration('cdc-places', params, true);
    if (!res.ok) throw new Error(`cdc-places: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<PlacesRecord[]>;
  },
};
