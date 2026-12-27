import { describe, expect, it } from 'vitest';
import { isLogged, observationsFrom, testPatterns, type DayObs } from './patterns';

const cycles = (n: number, len: number, f: (d: number) => Partial<DayObs>) => {
  const out: DayObs[] = [];
  for (let c = 0; c < n; c++)
    for (let d = 1; d <= len; d++) out.push({ cycleDay: d, cycleLen: len, cramps: 0, lowMood: 0, ...f(d) });
  return out;
};

describe('Feature D: symptom patterns', () => {
  it('finds cramps clustered around the period after 3 cycles', () => {
    const days = cycles(3, 28, (d) => ({ cramps: d <= 2 || d >= 27 ? 1 : 0 }));
    const [cr] = testPatterns(days, 3);
    expect(cr.shown).toBe(true);
  });
  it('does not show anything before enough cycles', () => {
    const days = cycles(2, 28, (d) => ({ cramps: d <= 2 || d >= 27 ? 1 : 0 }));
    expect(testPatterns(days, 2)[0].shown).toBe(false);
  });
  it('does not show a symptom that is LESS common in the window', () => {
    const days = cycles(4, 28, (d) => ({ cramps: d <= 2 || d >= 27 ? 0 : 1 }));
    const [cr] = testPatterns(days, 4);
    expect(cr.bhPass).toBe(true);
    expect(cr.shown).toBe(false);
  });
  it('never counts a day that was not logged as "no symptom"', () => {
    // cramps logged only in the window; every other day unlogged -> no comparison possible -> nothing shown
    const days = cycles(4, 28, (d) => (d <= 2 || d >= 27 ? { cramps: 1, lowMood: 0 } : { cramps: null, lowMood: null }));
    const [cr] = testPatterns(days, 4);
    expect(cr.table).toEqual([[16, 0], [0, 0]]);
    expect(cr.p).toBe(1);
    expect(cr.shown).toBe(false);
  });
  it('needs more cycles for low mood than for cramps', () => {
    const days = cycles(3, 28, (d) => ({ lowMood: d >= 24 ? 1 : 0 }));
    expect(testPatterns(days, 3)[1].enoughCycles).toBe(false);
  });
  it('reads app logs: unlogged days are null, logged days are 0 or 1', () => {
    const logs = {
      '2026-01-01': { date: '2026-01-01', pain: ['Cramps'], feelings: [] },
      '2026-01-02': { date: '2026-01-02', pain: [], feelings: ['Sad'] },
      '2026-01-03': { date: '2026-01-03', pain: [], feelings: [], water: 0, meals: {} },
    };
    const { days, completeCycles } = observationsFrom(logs, ['2026-01-01', '2026-01-29'], ['Sad']);
    expect(completeCycles).toBe(1);
    expect(days[0]).toMatchObject({ cycleDay: 1, cycleLen: 28, cramps: 1, lowMood: 0 });
    expect(days[1]).toMatchObject({ cramps: 0, lowMood: 1 });
    expect(days[2]).toMatchObject({ cramps: null, lowMood: null }); // empty log = not logged
    expect(isLogged(undefined)).toBe(false);
  });
});
