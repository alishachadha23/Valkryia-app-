import { describe, expect, it } from 'vitest';
import { firstCycleWindow, poolFor, posteriorNext, waitWindow } from './unknownPeriod';

describe('Feature G: "I don\'t remember my last period"', () => {
  it('uses the PCOS-like pool for a PCOS answer', () => {
    expect(poolFor('pcos_maybe')).toBe('pcos'); expect(poolFor('track')).toBe('other');
  });
  it('is a proper distribution with no mass on days already passed', () => {
    const p = posteriorNext('other', 7);
    expect(p.reduce((s, x) => s + x, 0)).toBeCloseTo(1, 12);
    expect(p.slice(0, 7).every((x) => x === 0)).toBe(true);
  });
  it('moves the window later each day her period has not come', () => {
    const d0 = waitWindow('other', 0), d7 = waitWindow('other', 7);
    expect(d7.lo).toBeGreaterThan(d0.lo);
    expect(d7.median).toBeGreaterThan(d0.median);
  });
  it('gives longer cycles for the PCOS-like pool after the first period', () => {
    expect(firstCycleWindow('pcos').median).toBeGreaterThan(firstCycleWindow('other').median);
  });
  it('copes with a very long wait', () => {
    const w = waitWindow('other', 500);
    expect(Number.isFinite(w.median)).toBe(true);
  });
});
