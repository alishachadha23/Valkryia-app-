import { describe, expect, it } from 'vitest';
import { benjaminiHochberg, erf, fisherExact, logGamma, median, normCdf, quantile, tCdf, tQuantile, variance } from './stats';

describe('stats helpers', () => {
  it('logGamma', () => { expect(logGamma(5)).toBeCloseTo(Math.log(24), 12); expect(logGamma(0.5)).toBeCloseTo(0.5 * Math.log(Math.PI), 12); });
  it('erf and the normal CDF', () => {
    expect(erf(1)).toBeCloseTo(0.8427007929497149, 14);
    expect(erf(3.5)).toBeCloseTo(0.9999992569016276, 14);
    expect(normCdf(1.2815515655446004)).toBeCloseTo(0.9, 12);
    expect(normCdf(-4)).toBeCloseTo(3.167124183311992e-5, 15);
  });
  it('Student t: Cauchy case and quantile round trip', () => {
    expect(tCdf(1, 1)).toBeCloseTo(0.75, 12);
    expect(tCdf(tQuantile(0.9, 3.7), 3.7)).toBeCloseTo(0.9, 10);
  });
  it('Fisher exact: textbook tea-tasting table', () => {
    expect(fisherExact(3, 1, 1, 3)).toBeCloseTo(0.48571428571428565, 12);
    expect(fisherExact(3, 1, 1, 3, 'greater')).toBeCloseTo(0.24285714285714283, 12);
    expect(fisherExact(0, 0, 3, 4)).toBe(1);
  });
  it('Benjamini-Hochberg is a step-up procedure', () => {
    expect(benjaminiHochberg([0.01, 0.04, 0.03, 0.2], 0.05)).toEqual([true, false, false, false]);
    expect(benjaminiHochberg([0.03, 0.04], 0.05)).toEqual([true, true]);
  });
  it('median, variance and numpy-style quantile', () => {
    expect(median([3, 1, 2, 10])).toBe(2.5);
    expect(variance([1, 2, 3])).toBe(1);
    expect(quantile([1, 2, 3, 4], 0.1)).toBeCloseTo(1.3, 12);
  });
});
