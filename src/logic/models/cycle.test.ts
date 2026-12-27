import { describe, expect, it } from 'vitest';
import C from './constants.json';
import { cycleCard, cycleLengthsFromStarts, nextCycle, profileFor } from './cycle';

describe('Feature A: cycle card', () => {
  it('has nothing to show with no complete cycle', () => expect(cycleCard([], 'regular')).toBeNull());
  it('shrinks 1-2 cycles towards the population with k = 1', () => {
    const mu = C.feature_a.populations.marquette.mu;
    expect(cycleCard([40], 'regular')!.typical).toBeCloseTo((mu + 40) / 2, 10);
    expect(cycleCard([40, 40], 'regular')!.method).toBe('shrinkage');
  });
  it('uses her median from 3 cycles, so one odd cycle does not drag it', () => {
    const c = cycleCard([28, 29, 90], 'regular')!;
    expect(c.method).toBe('median');
    expect(c.typical).toBe(29);
  });
  it('gives a range around her median that narrows as steady cycles come in', () => {
    const w = (h: number[]) => { const c = cycleCard(h, 'regular')!; return c.hi - c.lo; };
    expect(w([29, 29, 29, 29, 29, 29, 29, 29])).toBeLessThan(w([29]));
  });
  it('uses the PCOS-like population for a PCOS answer', () => {
    expect(cycleCard([40], 'pcos')!.typical).toBeCloseTo((C.feature_a.populations.sim_pcos.mu + 40) / 2, 10);
  });
});

describe('Feature B: next period (closed form)', () => {
  it('maps onboarding answers to populations', () => {
    expect(profileFor('pcos_dx')).toBe('pcos');
    expect(profileFor('peri')).toBe('peri');
    expect(profileFor('track')).toBe('regular');
    expect(profileFor(undefined)).toBe('regular');
  });
  it('predicts near her own steady cycles, with a narrow window', () => {
    const r = nextCycle([30, 30, 31, 30, 29, 30], 'regular');
    expect(r.pred).toBeGreaterThan(29); expect(r.pred).toBeLessThan(31);
    expect(r.hi - r.lo).toBeLessThan(8);
    expect(r.variable).toBe(false);
  });
  it('gives a wide window and the "varies a lot" note for very variable cycles', () => {
    const r = nextCycle([25, 45, 32, 60, 28, 50], 'pcos');
    expect(r.variable).toBe(true);
    expect(r.hi - r.lo).toBeGreaterThan(20);
    expect(r.lo).toBeLessThan(r.pred); expect(r.hi).toBeGreaterThan(r.pred);
  });
  it('works with no history (population only)', () => {
    const r = nextCycle([], 'regular');
    expect(r.pred).toBeCloseTo(C.feature_b.priors.marquette.mu0, 10);
  });
  it('turns period starts into cycle lengths', () => {
    expect(cycleLengthsFromStarts(['2026-03-01', '2026-01-01', '2026-01-30'])).toEqual([29, 30]);
    expect(cycleLengthsFromStarts(['2026-03-01'])).toEqual([]);
  });
});
