import { describe, it, expect } from 'vitest';
import { findDistrictCoordinates } from '../lib/constants/indian-states';
import { OpenMeteoWeatherService } from '../services/weather';

describe('Weather Service and Geographic Resolution', () => {
  it('correctly resolves known Indian agricultural districts from dataset', () => {
    const karnal = findDistrictCoordinates('Karnal');
    expect(karnal).toBeDefined();
    expect(karnal?.lat).toBeCloseTo(29.68, 1);
    expect(karnal?.lon).toBeCloseTo(76.99, 1);

    const ludhiana = findDistrictCoordinates('Ludhiana');
    expect(ludhiana).toBeDefined();
    expect(ludhiana?.name).toBe('Ludhiana');

    const nashik = findDistrictCoordinates('नासिक');
    expect(nashik).toBeDefined();
    expect(nashik?.name).toBe('Nashik');
  });

  it('returns null for unknown non-existent district', () => {
    const unknown = findDistrictCoordinates('NonExistentCityXYZ999');
    expect(unknown).toBeNull();
  });

  it('instantiates OpenMeteoWeatherService', () => {
    const service = new OpenMeteoWeatherService();
    expect(service).toBeDefined();
  });
});
