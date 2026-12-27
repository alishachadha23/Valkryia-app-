// Feature G: "I don't remember my last period". Lab winner: bayes_wait (results\REPORT.md Feature G;
// src\vmlab\feature_g.py posterior_next / window_from_post). With no date, every day of her cycle is
// equally likely to be today, her cycle length follows the population, and each day her period hasn't
// come rules out the dates already passed, so the estimate tightens every day.
import C from './constants.json';
import { quantile } from './stats';

const G = C.feature_g;
export type Pool = keyof typeof G.pools.value;

export const poolFor = (concern?: string | null): Pool =>
  concern === 'pcos_maybe' || concern === 'pcos_dx' ? 'pcos' : 'other';

/** Posterior over r = days from the day she answered until her next period, given no period in the
 * `daysWithout` days since. Returns probabilities for r = 1..max_days. */
export function posteriorNext(pool: Pool, daysWithout: number): number[] {
  const { counts, min_length } = G.pools.value[pool];
  const R = G.max_days.value;
  daysWithout = Math.min(daysWithout, R - 1); // past the longest cycle in the data: keep the last day possible
  const total = counts.reduce((s, x) => s + x, 0);
  const post: number[] = [];
  let sum = 0;
  for (let r = 1; r <= R; r++) {
    let p = 0;
    for (let i = 0; i < counts.length; i++) {
      const L = min_length + i;
      if (counts[i] && r <= L) p += counts[i] / L;
    }
    p = r > daysWithout ? p / total : 0;
    post.push(p); sum += p;
  }
  return post.map((p) => p / sum);
}

/** Median and 80% window (10th and 90th percentiles), in days from the day she answered. */
export function waitWindow(pool: Pool, daysWithout: number) {
  const post = posteriorNext(pool, daysWithout);
  const q = (a: number) => {
    let c = 0;
    for (let i = 0; i < post.length; i++) { c += post[i]; if (c >= a) return i + 1; }
    return post.length;
  };
  return { median: q(0.5), lo: q(0.1), hi: q(0.9) };
}

/** After her first real period: the next one from the population of women like her. */
export function firstCycleWindow(pool: Pool) {
  const { counts, min_length } = G.pools.value[pool];
  const xs: number[] = [];
  counts.forEach((c, i) => { for (let k = 0; k < c; k++) xs.push(min_length + i); });
  return { median: quantile(xs, 0.5), lo: quantile(xs, 0.1), hi: quantile(xs, 0.9) };
}
