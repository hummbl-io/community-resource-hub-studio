// Census TIGER/Line — geodatabase of legal/statistical boundaries (counties, tracts, ZCTAs).
// Public GeoJSON via Census GeoAPI. https://www.census.gov/geographies/mapping-files.html

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface TigerBoundary {
  geoId: string;
  geoName: string;
  geoType: string;        // 'county' | 'tract' | 'zcta' | 'state'
  geometry: unknown;      // GeoJSON geometry
  aland?: number;         // land area m²
  awater?: number;        // water area m²
  intPtLat?: number;
  intPtLon?: number;
}

export const censusTiger: Integration<TigerBoundary[]> = {
  id: 'census-tiger',
  name: 'Census TIGER/Line',
  domain: 'H',
  description: 'Geographic boundaries (counties, census tracts, ZCTAs, states) as GeoJSON for choropleth mapping.',
  license: 'Public Domain (U.S. Census Bureau)',
  needsServerProxy: true,
  homeUrl: 'https://www.census.gov/geographies/mapping-files.html',
  async fetch(params) {
    const res = await callIntegration('census-tiger', params, true);
    if (!res.ok) throw new Error(`census-tiger: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<TigerBoundary[]>;
  },
};
