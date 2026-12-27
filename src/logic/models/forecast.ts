// Feature E: chance of a symptom on a given day. Lab winner: pooled logistic regression
// (results\REPORT.md Feature E; src\vmlab\feature_e.py design()), coefficients in constants.json.
//
// SWITCHED OFF. The coefficients were learned from SIMULATED symptoms whose patterns are assumptions
// (C:\valkryia_models\data\SIMULATION_ASSUMPTIONS.md), so nothing from here may be shown to real users
// until it is refitted on real logs. constants.feature_e.enabled is false; symptomForecast() returns null
// unless a test passes force = true.
import C from './constants.json';

const E = C.feature_e;
export const FORECAST_ENABLED: boolean = E.enabled.value;

const bucket = (x: number, edges: number[]) => {
  let i = 0;
  while (i < edges.length && edges[i] < x) i++; // numpy searchsorted, side = 'left'
  return i;
};

/** Model features: one-hot cycle-day and days-to-period buckets (first bucket dropped) + logit(own rate). */
export function design(cycleDay: number, daysToPeriod: number, ownRate: number): number[] {
  const D = E.d_buckets.value, R = E.r_buckets.value;
  const x: number[] = [];
  const bd = bucket(cycleDay, D), br = bucket(daysToPeriod, R);
  for (let i = 1; i < D.length; i++) x.push(i === bd ? 1 : 0);
  for (let i = 1; i < R.length; i++) x.push(i === br ? 1 : 0);
  const [a, b] = E.own_rate_clip.value;
  const r = Math.min(Math.max(ownRate, a), b);
  x.push(Math.log(r / (1 - r)));
  return x;
}

/** Her own past rate, with the population base rate counted as constants' prior days. */
export function ownRate(yes: number, logged: number, target: 'cramps' | 'low_mood') {
  const k = E.own_rate_prior_days.value;
  return (yes + k * E.models.value[target].base_rate) / (logged + k);
}

export function symptomForecast(
  target: 'cramps' | 'low_mood', cycleDay: number, daysToPeriod: number, rate: number, force = false,
): number | null {
  if (!FORECAST_ENABLED && !force) return null;
  const m = E.models.value[target];
  const x = design(cycleDay, daysToPeriod, rate);
  const eta = m.intercept + x.reduce((s, v, i) => s + v * m.coef[i], 0);
  return 1 / (1 + Math.exp(-eta));
}
