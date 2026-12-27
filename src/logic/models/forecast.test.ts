import { describe, expect, it } from 'vitest';
import { FORECAST_ENABLED, design, ownRate, symptomForecast } from './forecast';

describe('Feature E: symptom forecast', () => {
  it('is switched off: nothing comes out unless a test forces it', () => {
    expect(FORECAST_ENABLED).toBe(false);
    expect(symptomForecast('cramps', 1, 28, 0.5)).toBeNull();
  });
  it('gives a probability when forced', () => {
    const p = symptomForecast('cramps', 1, 28, 0.5, true)!;
    expect(p).toBeGreaterThan(0); expect(p).toBeLessThan(1);
  });
  it('builds the same features as the lab', () => {
    const x = design(1, 28, 0.5);
    expect(x.at(-1)).toBeCloseTo(0, 12);
    expect(x.slice(0, -1).filter((v) => v === 1).length).toBe(1); // day 1 = dropped bucket; one r bucket set
  });
  it('blends her own rate with the population', () => {
    expect(ownRate(0, 0, 'cramps')).toBeGreaterThan(0);
  });
});
