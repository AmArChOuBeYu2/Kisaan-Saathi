import { describe, it, expect } from 'vitest';
import { generateAgriculturalAdvisories } from '../services/advisory';
import { CurrentWeather, DailyForecast } from '../types';

describe('Agricultural Advisory Engine', () => {
  const baseCurrent: CurrentWeather = {
    temp_c: 28,
    apparent_temp_c: 29,
    temp_min_today: 20,
    temp_max_today: 32,
    humidity: 50,
    wind_kph: 10,
    weather_code: 1,
    condition_text: 'Mainly clear',
    rain_mm: 0,
  };

  const baseDaily: DailyForecast[] = Array.from({ length: 7 }, (_, i) => ({
    date: `2026-10-${18 + i}`,
    temp_max: 32,
    temp_min: 20,
    rain_probability: 10,
    precipitation_sum: 0,
    condition_text: 'Clear sky',
    weather_code: 0,
  }));

  it('generates halt irrigation advisory when heavy rain is expected', () => {
    const rainyDaily = [...baseDaily];
    rainyDaily[0] = { ...rainyDaily[0], precipitation_sum: 25, rain_probability: 85 };

    const advisories = generateAgriculturalAdvisories(baseCurrent, rainyDaily, 'Wheat', 'tillering');
    const rainAdv = advisories.find(a => a.id === 'adv-rain-halt-irrigation');

    expect(rainAdv).toBeDefined();
    expect(rainAdv?.urgency).toBe('warning');
    expect(rainAdv?.recommendation).toContain('Wheat');
  });

  it('generates high wind warning when wind exceeds 18 km/h', () => {
    const windyCurrent = { ...baseCurrent, wind_kph: 24 };
    const advisories = generateAgriculturalAdvisories(windyCurrent, baseDaily);
    const windAdv = advisories.find(a => a.id === 'adv-spray-high-wind');

    expect(windAdv).toBeDefined();
    expect(windAdv?.urgency).toBe('warning');
    expect(windAdv?.recommendation).toContain('24 km/h');
  });

  it('triggers fungal disease caution when humidity is high in warm conditions', () => {
    const humidCurrent = { ...baseCurrent, humidity: 82, temp_c: 26 };
    const advisories = generateAgriculturalAdvisories(humidCurrent, baseDaily, 'Paddy');
    const fungalAdv = advisories.find(a => a.id === 'adv-fungal-risk');

    expect(fungalAdv).toBeDefined();
    expect(fungalAdv?.type).toBe('crop_protection');
    expect(fungalAdv?.recommendation).toContain('Paddy');
  });

  it('triggers heat stress alert when max temperature reaches 40C or above', () => {
    const heatDaily = [...baseDaily];
    heatDaily[1] = { ...heatDaily[1], temp_max: 42 };

    const advisories = generateAgriculturalAdvisories(baseCurrent, heatDaily);
    const heatAdv = advisories.find(a => a.id === 'adv-heat-stress');

    expect(heatAdv).toBeDefined();
    expect(heatAdv?.urgency).toBe('warning');
  });

  it('triggers frost risk warning when night minimum drops to 5C or below', () => {
    const coldDaily = [...baseDaily];
    coldDaily[2] = { ...coldDaily[2], temp_min: 3 };

    const advisories = generateAgriculturalAdvisories(baseCurrent, coldDaily);
    const frostAdv = advisories.find(a => a.id === 'adv-frost-warning');

    expect(frostAdv).toBeDefined();
    expect(frostAdv?.recommendation).toContain('3°C');
  });
});
