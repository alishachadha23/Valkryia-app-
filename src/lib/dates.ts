// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
const toISO = (t) =>
    `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`,
  today = () => toISO(new Date()),
  parseISO = (t) => {
    const [n, o, u] = t.split('-').map(Number);
    return new Date(n, o - 1, u);
  },
  addDays = (n, u) => {
    const a = parseISO(n);
    return (a.setDate(a.getDate() + u), toISO(a));
  },
  daysBetween = (t, n) => Math.round((parseISO(n).getTime() - parseISO(t).getTime()) / 864e5),
  lastNDays = (t, o = today()) =>
    Array.from(
      {
        length: t,
      },
      (n, a) => addDays(o, a - (t - 1)),
    ),
  fmtShort = (t) =>
    parseISO(t).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    }),
  fmtLong = (t) =>
    parseISO(t).toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    }),
  monthShort = (t) =>
    parseISO(t).toLocaleDateString('en-IN', {
      month: 'short',
    }),
  greeting = (t = new Date()) =>
    t.getHours() < 12 ? 'Good morning' : t.getHours() < 17 ? 'Good afternoon' : 'Good evening',
  uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export {
  toISO,
  today,
  parseISO,
  addDays,
  daysBetween,
  lastNDays,
  fmtShort,
  fmtLong,
  monthShort,
  greeting,
  uid,
};
