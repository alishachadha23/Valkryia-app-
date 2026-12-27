// Small numerical helpers for the on-phone models. No constants from the lab live here: these are
// standard formulas (sources named per function), checked against scipy in models.test-vectors.test.ts.

/** log Gamma(x) for x > 0 (Lanczos approximation, g = 7, n = 9; Numerical Recipes 3rd ed. section 6.1). */
const LANCZOS = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
];
export function logGamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - logGamma(1 - x);
  x -= 1;
  let a = LANCZOS[0];
  const t = x + 7.5;
  for (let i = 1; i < 9; i++) a += LANCZOS[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Regularized incomplete beta I_x(a, b) by Lentz's continued fraction (Numerical Recipes section 6.4). */
export function incBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x > (a + 1) / (a + b + 2)) return 1 - incBeta(1 - x, b, a);
  const lbt = logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x);
  const TINY = 1e-300;
  let c = 1;
  let d = 1 - ((a + b) * x) / (a + 1);
  if (Math.abs(d) < TINY) d = TINY;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
    c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d; h *= d * c;
    aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY;
    c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-15) break;
  }
  return (Math.exp(lbt) * h) / a;
}

/** Student-t cumulative distribution with df degrees of freedom (df may be fractional). */
export function tCdf(t: number, df: number): number {
  const x = df / (df + t * t);
  const tail = 0.5 * incBeta(x, df / 2, 0.5);
  return t >= 0 ? 1 - tail : tail;
}

/** Student-t quantile: bisection on tCdf to 1e-12 (robust for the small df the models use). */
export function tQuantile(p: number, df: number): number {
  if (p === 0.5) return 0;
  if (p < 0.5) return -tQuantile(1 - p, df);
  let lo = 0;
  let hi = 1;
  while (tCdf(hi, df) < p) hi *= 2;
  for (let i = 0; i < 200 && hi - lo > 1e-12 * Math.max(1, hi); i++) {
    const mid = (lo + hi) / 2;
    if (tCdf(mid, df) < p) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Student-t log density with location and scale. */
export function tLogPdf(x: number, df: number, loc: number, scale: number): number {
  const z = (x - loc) / scale;
  return (
    logGamma((df + 1) / 2) - logGamma(df / 2) - 0.5 * Math.log(df * Math.PI) - Math.log(scale) -
    ((df + 1) / 2) * Math.log1p((z * z) / df)
  );
}

const logChoose = (n: number, k: number) => logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);

/** Fisher's exact test for the 2x2 table [[a, b], [c, d]] from the hypergeometric distribution
 * (Agresti, Categorical Data Analysis, 3rd ed., section 3.5).
 * two-sided: sum of the probabilities of every table no more likely than the observed one
 * (relative tolerance 1e-7, as in R's fisher.test). greater: P(first cell >= a). */
export function fisherExact(
  a: number, b: number, c: number, d: number, alternative: 'two-sided' | 'greater' = 'two-sided',
): number {
  const r1 = a + b, r2 = c + d, c1 = a + c, n = r1 + r2;
  if (r1 === 0 || r2 === 0 || c1 === 0 || b + d === 0) return 1;
  const lo = Math.max(0, c1 - r2), hi = Math.min(r1, c1);
  const lp = (x: number) => logChoose(r1, x) + logChoose(r2, c1 - x) - logChoose(n, c1);
  let p = 0;
  if (alternative === 'greater') {
    for (let x = a; x <= hi; x++) p += Math.exp(lp(x));
  } else {
    const obs = lp(a);
    for (let x = lo; x <= hi; x++) {
      const l = lp(x);
      if (l <= obs + Math.log1p(1e-7)) p += Math.exp(l);
    }
  }
  return Math.min(1, p);
}

/** Benjamini–Hochberg step-up procedure (Benjamini & Hochberg 1995, JRSS B 57:289): which tests pass at FDR alpha. */
export function benjaminiHochberg(p: number[], alpha: number): boolean[] {
  const n = p.length;
  const order = p.map((v, i) => [v, i] as const).sort((x, y) => x[0] - y[0]);
  let k = 0;
  order.forEach(([v], r) => { if (v <= (alpha * (r + 1)) / n) k = r + 1; });
  const out = new Array<boolean>(n).fill(false);
  for (let r = 0; r < k; r++) out[order[r][1]] = true;
  return out;
}

export const median = (xs: number[]) => {
  const s = [...xs].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
export const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
/** Sample variance (n - 1 denominator); 0 for fewer than 2 values. */
export const variance = (xs: number[]) => {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1);
};

/** erf(x): Taylor series for |x| < 2, continued fraction for erfc beyond (Abramowitz & Stegun 7.1.5, 7.1.14). */
export function erf(x: number): number {
  const ax = Math.abs(x);
  if (ax < 2) {
    let term = ax, sum = ax;
    for (let n = 1; n < 200; n++) {
      term *= (-ax * ax) / n;
      const add = term / (2 * n + 1);
      sum += add;
      if (Math.abs(add) < 1e-17 * Math.abs(sum)) break;
    }
    const v = (2 / Math.sqrt(Math.PI)) * sum;
    return x < 0 ? -v : v;
  }
  // erfc(z) = exp(-z^2)/sqrt(pi) * 1/(z + 1/2/(z + 1/(z + 3/2/(z + ...)))) evaluated bottom-up
  let f = 0;
  for (let k = 150; k >= 1; k--) f = (k / 2) / (ax + f);
  const erfc = Math.exp(-ax * ax) / Math.sqrt(Math.PI) / (ax + f);
  return x < 0 ? erfc - 1 : 1 - erfc;
}
/** Standard normal cumulative distribution. */
export const normCdf = (x: number) => {
  const z = x / Math.SQRT2;
  if (z > -2) return 0.5 * (1 + erf(z));
  // lower tail straight from the continued fraction, so small probabilities keep full precision
  let f = 0;
  for (let k = 150; k >= 1; k--) f = (k / 2) / (-z + f);
  return (0.5 * Math.exp(-z * z)) / Math.sqrt(Math.PI) / (-z + f);
};

/** numpy.quantile with its default linear interpolation. */
export function quantile(xs: number[], q: number): number {
  const s = [...xs].sort((a, b) => a - b);
  const h = (s.length - 1) * q;
  const lo = Math.floor(h);
  return lo + 1 < s.length ? s[lo] + (h - lo) * (s[lo + 1] - s[lo]) : s[lo];
}
