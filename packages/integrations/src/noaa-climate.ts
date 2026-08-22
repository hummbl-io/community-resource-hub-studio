// Open-Meteo Weather — keyless weather forecast and historical archive.
// Replaces NOAA Climate (which requires a token). Open license.
// https://open-meteo.com/en/docs

import type { Integration, IntegrationResult } from './types';
import { callIntegration } from './types';

export interface WeatherRecord {
  date: string;
  tempMaxC: number;
  tempMinC: number;
  tempAvgC: number;
  precipitationMm: number;
  current?: {
    tempC: number;
    humidityPct: number;
    windSpeedKmh: number;
  };
}

export const noaaClimate: Integration<WeatherRecord[]> = {
  id: 'noaa-climate',
  name: 'Open-Meteo Weather',
  domain: 'O',
  description: 'Weather forecast and historical archive — temperature, precipitation, humidity.',
  license: 'Open (Open-Meteo, CC BY 4.0)',
  needsServerProxy: true,
  homeUrl: 'https://open-meteo.com/en/docs',
  async fetch(params) {
    const res = await callIntegration('noaa-climate', params, true);
    if (!res.ok) throw new Error(`noaa-climate: ${res.status} ${res.statusText}`);
    return (await res.json()) as IntegrationResult<WeatherRecord[]>;
  },
};
