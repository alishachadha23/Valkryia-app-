// Runs every case in test_vectors.json (made by the lab: C:\valkryia_models\scripts\stage7_export.py,
// copied from results\app_export\test_vectors.json) and checks the TypeScript models give the lab's
// outputs. Tolerance: 1e-6 absolute for days and probabilities, 1e-9 relative for p-values; whole-day
// outputs (Feature G windows, z-score alarms, rule flags) and test decisions must match exactly.
import { describe, expect, it } from 'vitest';
import V from './test_vectors.json';
import { cycleCard, nextCycle, posteriorNormal, posteriorRobust, type Profile } from './cycle';
import C from './constants.json';
import { phaseProbs } from './phase';
import { testPatterns, type DayObs } from './patterns';
import { symptomForecast } from './forecast';
import { evaluateRules, loadRules, zscoreAlarm } from './flags';
import { firstCycleWindow, posteriorNext, waitWindow, type Pool } from './unknownPeriod';
import { benjaminiHochberg, fisherExact, tQuantile } from './stats';

const TOL = 1e-6;
const close = (a: number, b: number, tol = TOL) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);
const relClose = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(b)));
const profileOfPop: Record<string, Profile> = { marquette: 'regular', sim_pcos: 'pcos', sim_peri: 'peri' };
const profileOfPrior: Record<string, Profile> = { marquette: 'regular', sim: 'pcos' };

describe('test vectors from the lab', () => {
  it('has about 200 cases', () => {
    const n = ['stats', 'feature_a', 'feature_b', 'feature_c', 'feature_d', 'feature_e', 'feature_f', 'feature_g']
      .reduce((s, k) => s + (V as unknown as Record<string, unknown[]>)[k].length, 0);
    expect(n).toBeGreaterThanOrEqual(180);
  });

  it('stats: t quantiles, Fisher exact, Benjamini-Hochberg', () => {
    for (const c of V.stats as any[]) {
      if (c.kind === 't_quantile') close(tQuantile(c.p, c.df), c.value, 1e-8);
      if (c.kind === 'fisher') {
        const [[a, b], [cc, d]] = c.table;
        relClose(fisherExact(a, b, cc, d, 'two-sided'), c.two_sided);
        relClose(fisherExact(a, b, cc, d, 'greater'), c.greater);
      }
      if (c.kind === 'bh') expect(benjaminiHochberg(c.p, 0.05)).toEqual(c.passed);
    }
  });

  it('Feature A: typical length and "usually between" range', () => {
    for (const c of V.feature_a) {
      const r = cycleCard(c.history, profileOfPop[c.population])!;
      close(r.typical, c.typical); close(r.lo, c.range_lo); close(r.hi, c.range_hi);
    }
  });

  it('Feature B: closed-form prediction and 80% window, both variants', () => {
    for (const c of V.feature_b) {
      const prof = profileOfPrior[c.prior];
      for (const variant of ['closed_normal', 'closed_robust'] as const) {
        const r = nextCycle(c.history, prof, variant);
        const e = c[variant];
        close(r.pred, e.pred); close(r.lo, e.lo); close(r.hi, e.hi); close(r.ownSd, e.post_sd);
      }
      const pr = C.feature_b.priors[c.prior as 'marquette' | 'sim'];
      expect(posteriorNormal(c.history, pr).nu).toBeCloseTo(pr.nu0 + c.history.length, 10);
      expect(posteriorRobust(c.history, pr).nu).toBeCloseTo(pr.nu0 + c.history.length, 10);
    }
  });

  it('Feature C: phase probabilities for every day', () => {
    for (const c of V.feature_c) {
      const P = phaseProbs(c.days, c.pred, c.lo, c.hi);
      P.forEach((row, i) => row.forEach((p, k) => close(p, c.probs[i][k])));
    }
  });

  it('Feature D: Fisher + BH per user, not-logged days skipped', () => {
    for (const c of V.feature_d) {
      const days: DayObs[] = c.days.map((d) => ({
        cycleDay: d.cycle_day, cycleLen: d.cycle_len, cramps: d.cramps as 0 | 1 | null, lowMood: d.low_mood as 0 | 1 | null,
      }));
      const res = testPatterns(days, c.complete_cycles);
      c.tests.forEach((t, i) => {
        expect(res[i].table).toEqual(t.table);
        relClose(res[i].p, t.p);
        expect(res[i].bhPass).toBe(t.bh_pass);
        expect(res[i].higherInWindow).toBe(t.higher_in_window);
      });
    }
  });

  it('Feature E: logistic forecast (computed only when forced; the feature is off)', () => {
    for (const c of V.feature_e) {
      expect(symptomForecast(c.target as 'cramps' | 'low_mood', c.cycle_day, c.days_to_period, c.own_rate)).toBeNull();
      close(symptomForecast(c.target as 'cramps' | 'low_mood', c.cycle_day, c.days_to_period, c.own_rate, true)!, c.p);
    }
  });

  it('Feature F: z-score alarms and rule results', () => {
    const rules = loadRules();
    for (const c of V.feature_f as any[]) {
      if (c.kind === 'zscore') expect(zscoreAlarm(c.cycles)).toBe(c.alarm_index);
      if (c.kind === 'rules') {
        expect(evaluateRules(rules, c.facts, true).map((f) => f.rule_id)).toEqual(c.flags_research_mode);
        expect(evaluateRules(rules, c.facts, false).map((f) => f.rule_id)).toEqual(c.flags_shown);
      }
    }
  });

  it('Feature G: window after t days without a period, and after the first period', () => {
    for (const c of V.feature_g as any[]) {
      if (c.after_first_period) {
        const w = firstCycleWindow(c.pool as Pool);
        close(w.median, c.median); close(w.lo, c.lo); close(w.hi, c.hi);
      } else {
        const w = waitWindow(c.pool as Pool, c.days_without_period);
        expect([w.median, w.lo, w.hi]).toEqual([c.median, c.lo, c.hi]);
        close(posteriorNext(c.pool as Pool, c.days_without_period).reduce((s, x) => s + x, 0), 1, 1e-12);
      }
    }
  });
});
