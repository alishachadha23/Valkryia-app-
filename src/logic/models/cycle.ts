// Features A (cycle card) and B (next period). Ported from the lab, C:\valkryia_models:
//   A: src\vmlab\feature_a.py (typical_values, spread_ranges); winner in results\REPORT.md Feature A:
//      shrinkage with k = 1 for 1-2 cycles, her median from 3 cycles; range = shrunk SD around her median.
//   B: src\vmlab\closed_form.py, the conjugate (closed-form) version of the hierarchical Bayesian model,
//      with population numbers from the converged PyMC fit (results\*_hier_pymc_summary_v2.csv).
// Every number used here is read from constants.json (results\app_export\model_constants.json).
import C from './constants.json';
import { mean, median, tQuantile, variance } from './stats';

export type Profile = 'regular' | 'pcos' | 'peri';
type Prior = { mu0: number; kappa0: number; nu0: number; s02: number; df: number };

/** Her onboarding answer picks the population (constants.profiles explains why). */
export function profileFor(concern?: string | null): Profile {
  if (concern === 'pcos_maybe' || concern === 'pcos_dx') return 'pcos';
  if (concern === 'peri') return 'peri';
  return 'regular';
}
const PROFILES = C.profiles.value as Record<Profile, { feature_a_population: string; feature_b_prior: string; feature_g_pool: string }>;
export const profileSettings = (p: Profile) => PROFILES[p];

// ------------------------------------------------------------------ Feature A
export type CycleCard = {
  cycles: number;
  /** her typical cycle length (unrounded) and how it was worked out */
  typical: number;
  method: 'shrinkage' | 'median';
  /** "usually between lo and hi days" (unrounded; show Math.round of each) */
  lo: number;
  hi: number;
};

export function cycleCard(lengths: number[], profile: Profile): CycleCard | null {
  const n = lengths.length;
  if (!n) return null;
  const A = C.feature_a;
  const pop = A.populations[PROFILES[profile].feature_a_population as keyof typeof A.populations];
  const k = A.shrink_k.value;
  const useMedian = n >= A.median_from_cycles.value;
  const typical = useMedian ? median(lengths) : (k * pop.mu + n * mean(lengths)) / (k + n);
  const K = A.range_pseudo_cycles.value;
  const s2 = (K * pop.sigma2 + (n - 1) * variance(lengths)) / (K + n - 1);
  const half = A.z80.value * Math.sqrt(s2);
  const centre = median(lengths);
  return { cycles: n, typical, method: useMedian ? 'median' : 'shrinkage', lo: centre - half, hi: centre + half };
}

// ------------------------------------------------------------------ Feature B
export type Posterior = { kappa: number; mu: number; nu: number; s2: number };

export function posteriorNormal(h: number[], pr: Prior): Posterior {
  const n = h.length;
  if (!n) return { kappa: pr.kappa0, mu: pr.mu0, nu: pr.nu0, s2: pr.s02 };
  const ybar = mean(h);
  const ss = h.reduce((s, x) => s + (x - ybar) ** 2, 0);
  const kn = pr.kappa0 + n, vn = pr.nu0 + n;
  const mun = (pr.kappa0 * pr.mu0 + n * ybar) / kn;
  const s2n = (pr.nu0 * pr.s02 + ss + (pr.kappa0 * n * (ybar - pr.mu0) ** 2) / kn) / vn;
  return { kappa: kn, mu: mun, nu: vn, s2: s2n };
}

/** Student-t cycles by iterative re-weighting (closed_form.posterior_robust). */
export function posteriorRobust(h: number[], pr: Prior, iters = C.feature_b.robust_iterations.value): Posterior {
  const n = h.length;
  if (!n) return posteriorNormal(h, pr);
  let w = h.map(() => 1);
  let out: Posterior = { kappa: 0, mu: 0, nu: 0, s2: 0 };
  for (let it = 0; it < iters; it++) {
    const W = w.reduce((s, x) => s + x, 0);
    const ybar = h.reduce((s, x, i) => s + w[i] * x, 0) / W;
    const ssw = h.reduce((s, x, i) => s + w[i] * (x - ybar) ** 2, 0);
    const kn = pr.kappa0 + W;
    const mun = (pr.kappa0 * pr.mu0 + W * ybar) / kn;
    const vn = pr.nu0 + n;
    const s2n = (pr.nu0 * pr.s02 + ssw + (pr.kappa0 * W * (ybar - pr.mu0) ** 2) / kn) / vn;
    out = { kappa: kn, mu: mun, nu: vn, s2: s2n };
    w = h.map((x) => (pr.df + 1) / (pr.df + (x - mun) ** 2 / s2n));
  }
  return out;
}

export type NextCycle = {
  /** predicted length of the cycle in progress, in days from the last period start */
  pred: number;
  lo: number;
  hi: number;
  /** her own cycle-to-cycle spread (SD, days) as the model sees it */
  ownSd: number;
  /** her cycles vary a lot: show the window as a rough guide */
  variable: boolean;
};

export function nextCycle(lengths: number[], profile: Profile, variant = C.feature_b.variant.value): NextCycle {
  const pr = C.feature_b.priors[PROFILES[profile].feature_b_prior as keyof typeof C.feature_b.priors] as Prior;
  const robust = variant === 'closed_robust';
  const p = robust ? posteriorRobust(lengths, pr) : posteriorNormal(lengths, pr);
  const scale = Math.sqrt(p.s2 * (1 + 1 / p.kappa));
  const df = robust ? Math.min(p.nu, pr.df) : p.nu; // robust: never lighter-tailed than her cycles
  const t = tQuantile(C.feature_b.window_quantile.value, df);
  const ownSd = Math.sqrt(p.s2);
  return { pred: p.mu, lo: p.mu - t * scale, hi: p.mu + t * scale, ownSd, variable: ownSd > C.feature_b.high_spread_sd.value };
}

/** Lengths of her complete cycles from logged period starts (ISO dates), oldest first. */
export function cycleLengthsFromStarts(starts: string[]): number[] {
  const s = [...new Set(starts)].sort();
  const day = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    return Date.UTC(y, m - 1, d) / 864e5;
  };
  const out: number[] = [];
  for (let i = 1; i < s.length; i++) out.push(day(s[i]) - day(s[i - 1]));
  return out;
}
