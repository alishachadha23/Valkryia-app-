// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import {
  useState,
  useRef,
  useLayoutEffect,
  useEffect,
  useCallback,
  useMemo,
  createContext,
  useContext,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { OLD_KEYS, migrateOld } from './migrate';
import { defaultSettings, emptyLog } from './types';
import {
  isDemo,
  syncProfile,
  syncPeriods,
  pullAll,
  syncLog,
  signOutRemote,
  deleteAccountRemote,
  syncLab,
  syncBooking,
} from './supabase';
import { applyReminders, askForNotifications, ALL_REMINDERS_OFF } from '../lib/reminders';
let notificationsAskInFlight = false;
import { needsEstimate, estimateCycle } from '../logic/estimate';
import { today, uid, addDays } from '../lib/dates';
export function AppStoreProvider({ children: e }) {
  const [s, f] = useState(c),
    p = useRef(s);
  (useLayoutEffect(() => {
    p.current = s;
  }, [s]),
    useEffect(() => {
      (async () => {
        const e = await AsyncStorage.getItem(u),
          s = e ? JSON.parse(e) : null;
        if (s && (s.answers || Object.keys(s.logs ?? {}).length)) return s;
        const [a, n, o] = await Promise.all([
          AsyncStorage.getItem(OLD_KEYS.answers),
          AsyncStorage.getItem(OLD_KEYS.daily),
          AsyncStorage.getItem(OLD_KEYS.today),
        ]);
        return {
          ...(s ?? {}),
          ...(migrateOld({
            answers: a,
            daily: n,
            today: o,
          }) ?? {}),
        };
      })()
        .then((e) => {
          f((s) => ({
            ...s,
            ...e,
            settings: {
              ...defaultSettings,
              ...(e.settings ?? {}),
            },
            session: {
              ...s.session,
              ...(e.session ?? {}),
              demo: isDemo,
            },
            hydrated: true,
          }));
        })
        .catch(() =>
          f((e) => ({
            ...e,
            hydrated: true,
          })),
        );
    }, []),
    useEffect(() => {
      if (!s.hydrated) return;
      const { hydrated: e, ...a } = s,
        n = setTimeout(() => AsyncStorage.setItem(u, JSON.stringify(a)).catch(() => {}), 250);
      return () => clearTimeout(n);
    }, [s]));
  const h = () =>
      p.current.session.signedIn && !p.current.session.demo ? p.current.session.userId : undefined,
    b = useCallback((e0) => {
      const e = needsEstimate(e0)
        ? { ...e0, lastPeriodEstimate: e0.lastPeriodEstimate ?? estimateCycle(e0) }
        : e0?.lastPeriodEstimate && e0.lastPeriodStart
          ? { ...e0, lastPeriodEstimate: null }
          : e0;
      f((s) => {
        const t =
            e.lastPeriodStart && !s.periods.some((s) => s.start === e.lastPeriodStart)
              ? [
                  ...s.periods,
                  {
                    start: e.lastPeriodStart,
                  },
                ].sort((e, s) => e.start.localeCompare(s.start))
              : s.periods,
          a = h();
        return (
          a && (syncProfile(a, e, s.settings, s.questions), syncPeriods(a, t)),
          {
            ...s,
            answers: e,
            periods: t,
          }
        );
      });
    }, []),
    w = useCallback(async (e, s) => {
      let t = null;
      (isDemo || (t = await pullAll(s).catch(() => null)),
        f((a) => {
          const n = t
              ? {
                  ...a,
                  answers: t.answers,
                  logs: {
                    ...t.logs,
                    ...a.logs,
                  },
                  periods: t.periods.length ? t.periods : a.periods,
                  labs: t.labs,
                  bookings: t.bookings,
                  questions: t.questions,
                  settings: {
                    ...defaultSettings,
                    ...(t.settings ?? {}),
                  },
                }
              : a,
            o = {
              signedIn: true,
              phone: e,
              userId: s,
              demo: isDemo,
            };
          return (
            isDemo ||
              !n.answers ||
              t ||
              (syncProfile(s, n.answers, n.settings, n.questions),
              syncPeriods(s, n.periods),
              Object.values(n.logs).forEach((e) => syncLog(s, e))),
            {
              ...n,
              session: o,
            }
          );
        }));
    }, []),
    k = useCallback(async () => {
      (await signOutRemote(),
        await applyReminders({
          ...defaultSettings,
          logReminder: false,
          periodReminder: false,
        }),
        f({
          ...c,
          hydrated: true,
        }));
    }, []),
    S = useCallback(async () => {
      const e = await deleteAccountRemote();
      return e.ok
        ? (await AsyncStorage.removeItem(u).catch(() => {}),
          await applyReminders({
            ...defaultSettings,
            logReminder: false,
            periodReminder: false,
          }),
          f({
            ...c,
            hydrated: true,
          }),
          e)
        : e;
    }, []),
    P = useCallback((e = today()) => p.current.logs[e] ?? emptyLog(e), []),
    C = useCallback((e, s = today()) => {
      f((t) => {
        const a = {
            ...(t.logs[s] ?? emptyLog(s)),
            ...e,
            date: s,
          },
          n = h();
        return (
          n && syncLog(n, a),
          {
            ...t,
            logs: {
              ...t.logs,
              [s]: a,
            },
          }
        );
      });
    }, []),
    D = useCallback((e = today()) => {
      f((s) => {
        if (s.periods.some((s) => s.start === e)) return s;
        const t = [
            ...s.periods,
            {
              start: e,
            },
          ].sort((e, s) => e.start.localeCompare(s.start)),
          a = s.answers
            ? {
                ...s.answers,
                lastPeriodStart: e,
                lastPeriodUnknown: false,
              }
            : s.answers,
          n = h();
        return (
          n && (syncPeriods(n, t), a && syncProfile(n, a, s.settings, s.questions)),
          {
            ...s,
            periods: t,
            answers: a,
          }
        );
      });
    }, []),
    // When her period ended (ISO date), or end: null + endSkipped when she chose to skip the question.
    PE = useCallback((start, end, skipped = false) => {
      f((s) => {
        const t = s.periods.map((p) =>
            p.start === start ? { ...p, end: end ?? null, endSkipped: !end && skipped } : p,
          ),
          n = h();
        return (n && syncPeriods(n, t), { ...s, periods: t });
      });
    }, []),
    v = useCallback((e) => {
      const s = {
        ...e,
        id: uid(),
      };
      f((e) => {
        const t = h();
        return (
          t && syncLab(t, s),
          {
            ...e,
            labs: [...e.labs, s],
          }
        );
      });
    }, []),
    L = useCallback((e) => {
      f((s) => {
        const t = s.labs.find((s) => s.id === e),
          a = h();
        return (
          a && t && syncLab(a, t, true),
          {
            ...s,
            labs: s.labs.filter((s) => s.id !== e),
          }
        );
      });
    }, []),
    M = useCallback((e) => {
      const s = {
        ...e,
        id: uid(),
        status: 'requested',
        createdAt: new Date().toISOString(),
      };
      return (
        f((e) => {
          const t = h();
          return (
            t && syncBooking(t, s),
            {
              ...e,
              bookings: [...e.bookings, s],
            }
          );
        }),
        s
      );
    }, []),
    O = useCallback((e) => {
      f((s) => {
        const t = h();
        return (
          t && s.answers && syncProfile(t, s.answers, s.settings, e),
          {
            ...s,
            questions: e,
          }
        );
      });
    }, []),
    I = useCallback((e) => {
      f((s) => {
        const t = {
          ...s.settings,
          ...e,
        };
        applyReminders(t).catch(() => {});
        const a = h();
        return (
          a && s.answers && syncProfile(a, s.answers, t, s.questions),
          {
            ...s,
            settings: t,
          }
        );
      });
    }, []),
    // Sample data exists only in demo mode (no server). Every sample record carries sample: true and
    // src/data/supabase.ts refuses to upload anything marked that way.
    A = useCallback(() => {
      if (!isDemo) return;
      f((e) => {
        const s = today(),
          t = [addDays(s, -121), addDays(s, -87), addDays(s, -46), addDays(s, -8)].map((e) => ({
            start: e,
            sample: true,
          })),
          a = {
            ...e.logs,
          },
          o = ['Okay', 'Happy', 'Sad', 'Moody', 'Calm', 'Sensitive', 'Irritated'],
          r = ['Cramps', 'Headache', 'Lower back', 'Breast tenderness'],
          i = ['Bloating', 'Acne', 'Hair thinning'];
        for (let e = 0; e < 90; e++) {
          const t = addDays(s, -e);
          if (a[t] && 0 === e) continue;
          const d = (s) => (43758.5453 * Math.sin(12.9898 * e + 78.233 * s)) % 1,
            u = (e) => Math.abs(d(e));
          a[t] = {
            ...emptyLog(t),
            sample: true,
            feelings: u(1) < 0.7 ? [o[Math.floor(u(2) * o.length)]] : [],
            pain: u(3) < 0.35 ? [r[Math.floor(u(4) * r.length)]] : [],
            pcos: u(5) < 0.45 ? [i[Math.floor(u(6) * i.length)]] : [],
            sleepScore: 3 + Math.floor(7 * u(7)),
            energy: ['Exhausted', 'Tired', 'Okay', 'Energetic'][Math.floor(4 * u(8))],
            moodGood: u(9) < 0.55,
            moods: [
              u(9) < 0.55
                ? ['Calm', 'Happy', 'Content'][Math.floor(3 * u(10))]
                : ['Tired', 'Anxious', 'Irritable'][Math.floor(3 * u(10))],
            ],
            stress: 2 + Math.floor(7 * u(11)),
            water: 3 + Math.floor(6 * u(12)),
            movementMin: u(13) < 0.6 ? 10 + 10 * Math.floor(4 * u(14)) : 0,
            meals: {
              breakfast: u(15) < 0.7,
              lunch: u(16) < 0.7,
              dinner: u(17) < 0.6,
            },
            hairFall: 1 + Math.floor(3 * u(18)),
            supplementTaken: u(19) < 0.7,
          };
        }
        const d = e.labs.length
            ? e.labs
            : [
                {
                  id: uid(),
                  sample: true,
                  date: addDays(s, -30),
                  name: 'Fasting glucose',
                  value: 96,
                  unit: 'mg/dL',
                  low: 70,
                  high: 99,
                },
                {
                  id: uid(),
                  sample: true,
                  date: addDays(s, -30),
                  name: 'TSH',
                  value: 2.4,
                  unit: 'mIU/L',
                  low: 0.4,
                  high: 4,
                },
                {
                  id: uid(),
                  sample: true,
                  date: addDays(s, -30),
                  name: 'Vitamin D',
                  value: 18,
                  unit: 'ng/mL',
                  low: 30,
                  high: 100,
                },
              ],
          u = e.answers
            ? {
                ...e.answers,
                lastPeriodStart: t[t.length - 1].start,
                lastPeriodUnknown: false,
              }
            : e.answers;
        return {
          ...e,
          logs: a,
          periods: t,
          labs: d,
          answers: u,
        };
      });
    }, []),
    // Asks for notification permission once, after onboarding. If she says no, every reminder is off.
    N = useCallback(async () => {
      if (p.current.settings.notificationsAsked || notificationsAskInFlight) return;
      notificationsAskInFlight = true;
      try {
        const ok = await askForNotifications().catch(() => false);
        I(ok ? { notificationsAsked: true } : { ...ALL_REMINDERS_OFF, notificationsAsked: true });
      } finally {
        notificationsAskInFlight = false;
      }
    }, []),
    E = useMemo(
      () => ({
        ...s,
        setAnswers: b,
        signedIn: w,
        signOut: k,
        deleteAccount: S,
        logFor: P,
        updateLog: C,
        logPeriodStart: D,
        setPeriodEnd: PE,
        addLab: v,
        removeLab: L,
        requestBooking: M,
        setQuestions: O,
        updateSettings: I,
        loadSampleData: A,
        askNotificationsOnce: N,
      }),
      [s, b, w, k, S, P, C, D, PE, v, L, M, O, I, A, N],
    );
  return <y.Provider value={E}>{e}</y.Provider>;
}
export function useToday() {
  return useApp().logs[today()] ?? emptyLog(today());
}
var e;
const u = 'valkryia.app.v1',
  c = {
    hydrated: false,
    session: {
      signedIn: false,
      demo: isDemo,
    },
    answers: null,
    logs: {},
    periods: [],
    labs: [],
    bookings: [],
    questions: [],
    settings: defaultSettings,
  },
  y = createContext(null);
export function useApp() {
  const e = useContext(y);
  if (!e) throw new Error('useApp must be used inside AppStoreProvider');
  return e;
}
