// Open-Meteo Air Quality — keyless PM2.5, PM10, ozone, NO2.
// Replaces EPA AirNow (which requires a token). Open license.
// https://open-meteo.com/en/docs/air-quality-api

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface AirQualityRecord {
  pm25: number;
  pm10: number;
  ozone: number;
  nitrogenDioxide: number;
  sulphurDioxide: number;
  carbonMonoxide: number;
  timestamp: string;
}

export const epaAirNow: Integration<AirQualityRecord[]> = {
  id: 'epa-airnow',
  name: 'Open-Meteo Air Quality',
  domain: 'O',
  description: 'Real-time air quality — PM2.5, PM10, ozone, NO2, SO2, CO.',
  license: 'Open (Open-Meteo, CC BY 4.0)',
  needsServerProxy: true,
  homeUrl: 'https://open-meteo.com/en/docs/air-quality-api',
  async fetch(params) {
    const res = await callIntegration('epa-airnow', params, true);
    if (!res.ok) throw new Error(`epa-airnow: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<AirQualityRecord[]>;
  },
};
