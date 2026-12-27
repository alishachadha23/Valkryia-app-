// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { monthShort, daysBetween, today, lastNDays } from '../lib/dates';
import { LOW_MOOD, BAD_SLEEP } from '../content/index';
export function cycleLengths(t) {
  const o = [...t].map((t) => t.start).sort(),
    s = [];
  for (let t = 1; t < o.length; t++)
    s.push({
      label: monthShort(o[t - 1]),
      days: daysBetween(o[t - 1], o[t]),
    });
  return s.slice(-6);
}
export function lastPeriodStart(t) {
  return t.length
    ? [...t]
        .map((t) => t.start)
        .sort()
        .at(-1)
    : null;
}
export function daysSince(t) {
  return t ? daysBetween(t, today()) : null;
}
export function moodBreakdown(t, o = 14) {
  const s = {};
  for (const a of lastNDays(o)) for (const n of t[a]?.moods ?? []) s[n] = (s[n] ?? 0) + 1;
  const a = Object.entries(s).sort((t, n) => n[1] - t[1]),
    l = a.reduce((t, [, n]) => t + n, 0);
  return {
    entries: a,
    total: l,
  };
}
export function symptomGrid(o, s = 14, a = 5) {
  const l = lastNDays(s),
    c = (n) =>
      n
        ? [
            ...n.pain,
            ...n.pcos,
            ...n.cravings.map((t) => `${t} cravings`),
            ...n.feelings.filter((n) => LOW_MOOD.includes(n)),
          ]
        : [],
    u = {};
  l.forEach((t) => c(o[t]).forEach((t) => (u[t] = (u[t] ?? 0) + 1)));
  const i = Object.entries(u)
    .sort((t, n) => n[1] - t[1])
    .slice(0, a)
    .map(([t]) => t);
  return {
    days: l,
    rows: i.map((t) => ({
      name: t,
      cells: l.map((n) => c(o[n]).includes(t)),
    })),
  };
}
export function symptomCounts(o, s = 90) {
  const a = {};
  for (const l of lastNDays(s)) {
    const n = o[l];
    n &&
      ([...n.pain, ...n.pcos, ...n.feelings.filter((n) => LOW_MOOD.includes(n))].forEach(
        (t) => (a[t] = (a[t] ?? 0) + 1),
      ),
      ('Exhausted' !== n.energy && 'Tired' !== n.energy) ||
        (a['Low energy'] = (a['Low energy'] ?? 0) + 1));
  }
  return Object.entries(a).sort((t, n) => n[1] - t[1]);
}
export function weekTotals(t) {
  const o = lastNDays(7);
  return {
    movement: o.reduce((n, o) => n + (t[o]?.movementMin ?? 0), 0),
    supplement: o.map((n) => !!t[n]?.supplementTaken),
    days: o,
  };
}
export function lifestyle(t, s = 30) {
  const a = lastNDays(s)
      .map((n) => t[n])
      .filter(Boolean),
    l = avg(a.map((t) => t.sleepScore).filter((t) => 'number' == typeof t)),
    c = avg(a.map((t) => t.water).filter((t) => t > 0)),
    u = a
      .flatMap((t) => [t.meals.breakfast, t.meals.lunch, t.meals.dinner])
      .filter((t) => undefined !== t),
    i = u.length ? Math.round((u.filter(Boolean).length / u.length) * 100) : null,
    f = Math.max(1, s / 7),
    m = Math.round(a.reduce((t, n) => t + n.movementMin, 0) / f);
  return {
    sleep: l,
    water: c,
    balanced: i,
    movement: m,
    loggedDays: a.length,
  };
}
export function isLowDay(n) {
  const o = n.feelings.some((n) => LOW_MOOD.includes(n)) || false === n.moodGood,
    s =
      ('number' == typeof n.sleepScore && n.sleepScore <= 4) ||
      n.sleepTags.some((n) => BAD_SLEEP.includes(n));
  return o && s;
}
export function avg(t) {
  return t.length ? Math.round(t.reduce((t, n) => t + n, 0) / t.length) : null;
}
export const outOfRange = (t) => t.value < t.low || t.value > t.high;
