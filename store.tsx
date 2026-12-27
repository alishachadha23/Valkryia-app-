import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Answers } from "../logic/types";
import { addDays, today, uid } from "../lib/dates";
import { applyReminders } from "../lib/notifications";
import { migrateOld, OLD_KEYS } from "./migrate";
import * as remote from "./supabase";
import { defaultSettings, emptyLog, type AppState, type Booking, type DailyLog, type LabResult, type Settings } from "./types";

const KEY = "valkryia.app.v1";

const initial: AppState = {
  hydrated: false,
  session: { signedIn: false, demo: remote.isDemo },
  answers: null, logs: {}, periods: [], labs: [], bookings: [], questions: [], settings: defaultSettings,
};

type Actions = {
  setAnswers: (a: Answers) => void;
  signedIn: (phone: string, userId: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<{ ok: boolean; error?: string }>;
  logFor: (date?: string) => DailyLog;
  updateLog: (patch: Partial<DailyLog>, date?: string) => void;
  logPeriodStart: (date?: string) => void;
  addLab: (lab: Omit<LabResult, "id">) => void;
  removeLab: (id: string) => void;
  requestBooking: (b: Omit<Booking, "id" | "status" | "createdAt">) => Booking;
  setQuestions: (q: string[]) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  loadSampleData: () => void;
};

const Ctx = createContext<(AppState & Actions) | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initial);
  const ref = useRef(state);
  // Actions read the latest state through this ref
  useLayoutEffect(() => { ref.current = state; }, [state]);

  // Load from the phone once
  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(KEY);
      const saved = raw ? (JSON.parse(raw) as Partial<AppState>) : null;
      if (saved && (saved.answers || Object.keys(saved.logs ?? {}).length)) return saved;
      // Nothing saved yet in this version: bring across data from a preview build, if any
      const [answers, daily, todayRaw] = await Promise.all([AsyncStorage.getItem(OLD_KEYS.answers), AsyncStorage.getItem(OLD_KEYS.daily), AsyncStorage.getItem(OLD_KEYS.today)]);
      return { ...(saved ?? {}), ...(migrateOld({ answers, daily, today: todayRaw }) ?? {}) };
    })()
      .then((saved) => {
        setState((s) => ({ ...s, ...saved, settings: { ...defaultSettings, ...(saved.settings ?? {}) }, session: { ...s.session, ...(saved.session ?? {}), demo: remote.isDemo }, hydrated: true }));
      })
      .catch(() => setState((s) => ({ ...s, hydrated: true })));
  }, []);

  // Save to the phone on every change
  useEffect(() => {
    if (!state.hydrated) return;
    const { hydrated, ...rest } = state;
    const t = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(rest)).catch(() => undefined), 250);
    return () => clearTimeout(t);
  }, [state]);

  const userId = () => (ref.current.session.signedIn && !ref.current.session.demo ? ref.current.session.userId : undefined);

  const setAnswers = useCallback((a: Answers) => {
    setState((s) => {
      const periods = a.lastPeriodStart && !s.periods.some((p) => p.start === a.lastPeriodStart) ? [...s.periods, { start: a.lastPeriodStart }].sort((x, y) => x.start.localeCompare(y.start)) : s.periods;
      const id = userId();
      if (id) { remote.syncProfile(id, a, s.settings, s.questions); remote.syncPeriods(id, periods); }
      return { ...s, answers: a, periods };
    });
  }, []);

  const signedIn = useCallback(async (phone: string, id: string) => {
    let pulled: Awaited<ReturnType<typeof remote.pullAll>> = null;
    if (!remote.isDemo) pulled = await remote.pullAll(id).catch(() => null);
    setState((s) => {
      const next: AppState = pulled
        ? { ...s, answers: pulled.answers, logs: { ...pulled.logs, ...s.logs }, periods: pulled.periods.length ? pulled.periods : s.periods, labs: pulled.labs, bookings: pulled.bookings, questions: pulled.questions, settings: { ...defaultSettings, ...(pulled.settings ?? {}) } }
        : s;
      const session = { signedIn: true, phone, userId: id, demo: remote.isDemo };
      // First sign-in on this phone with answers from onboarding: push them up.
      if (!remote.isDemo && next.answers && !pulled) {
        remote.syncProfile(id, next.answers, next.settings, next.questions);
        remote.syncPeriods(id, next.periods);
        Object.values(next.logs).forEach((l) => remote.syncLog(id, l));
      }
      return { ...next, session };
    });
  }, []);

  const signOut = useCallback(async () => {
    await remote.signOutRemote();
    await applyReminders({ ...defaultSettings, logReminder: false, periodReminder: false });
    setState({ ...initial, hydrated: true });
  }, []);

  const deleteAccount = useCallback(async () => {
    const r = await remote.deleteAccountRemote();
    if (!r.ok) return r;
    await AsyncStorage.removeItem(KEY).catch(() => undefined);
    await applyReminders({ ...defaultSettings, logReminder: false, periodReminder: false });
    setState({ ...initial, hydrated: true });
    return r;
  }, []);

  const logFor = useCallback((date = today()) => ref.current.logs[date] ?? emptyLog(date), []);

  const updateLog = useCallback((patch: Partial<DailyLog>, date = today()) => {
    setState((s) => {
      const log = { ...(s.logs[date] ?? emptyLog(date)), ...patch, date };
      const id = userId(); if (id) remote.syncLog(id, log);
      return { ...s, logs: { ...s.logs, [date]: log } };
    });
  }, []);

  const logPeriodStart = useCallback((date = today()) => {
    setState((s) => {
      if (s.periods.some((p) => p.start === date)) return s;
      const periods = [...s.periods, { start: date }].sort((a, b) => a.start.localeCompare(b.start));
      const answers = s.answers ? { ...s.answers, lastPeriodStart: date, lastPeriodUnknown: false } : s.answers;
      const id = userId(); if (id) { remote.syncPeriods(id, periods); if (answers) remote.syncProfile(id, answers, s.settings, s.questions); }
      return { ...s, periods, answers };
    });
  }, []);

  const addLab = useCallback((lab: Omit<LabResult, "id">) => {
    const full = { ...lab, id: uid() };
    setState((s) => { const id = userId(); if (id) remote.syncLab(id, full); return { ...s, labs: [...s.labs, full] }; });
  }, []);

  const removeLab = useCallback((labId: string) => {
    setState((s) => {
      const lab = s.labs.find((l) => l.id === labId);
      const id = userId(); if (id && lab) remote.syncLab(id, lab, true);
      return { ...s, labs: s.labs.filter((l) => l.id !== labId) };
    });
  }, []);

  const requestBooking = useCallback((b: Omit<Booking, "id" | "status" | "createdAt">) => {
    const full: Booking = { ...b, id: uid(), status: "requested", createdAt: new Date().toISOString() };
    setState((s) => { const id = userId(); if (id) remote.syncBooking(id, full); return { ...s, bookings: [...s.bookings, full] }; });
    return full;
  }, []);

  const setQuestions = useCallback((q: string[]) => {
    setState((s) => { const id = userId(); if (id && s.answers) remote.syncProfile(id, s.answers, s.settings, q); return { ...s, questions: q }; });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((s) => {
      const settings = { ...s.settings, ...patch };
      applyReminders(settings).catch(() => undefined);
      const id = userId(); if (id && s.answers) remote.syncProfile(id, s.answers, settings, s.questions);
      return { ...s, settings };
    });
  }, []);

  /** Fills ~3 months of realistic logs so the dashboards have something to show in demos. */
  const loadSampleData = useCallback(() => {
    setState((s) => {
      const t = today();
      // Four period starts 34, 41 and 38 days apart, the last one 8 days ago.
      const periods = [addDays(t, -121), addDays(t, -87), addDays(t, -46), addDays(t, -8)].map((start) => ({ start }));
      const logs: Record<string, DailyLog> = { ...s.logs };
      const feel = ["Okay", "Happy", "Sad", "Moody", "Calm", "Sensitive", "Irritated"];
      const pains = ["Cramps", "Headache", "Lower back", "Breast tenderness"];
      const pcos = ["Bloating", "Acne", "Hair thinning"];
      for (let i = 0; i < 90; i++) {
        const d = addDays(t, -i);
        if (logs[d] && i === 0) continue;
        const r = (n: number) => (Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1;
        const rr = (n: number) => Math.abs(r(n));
        logs[d] = {
          ...emptyLog(d),
          feelings: rr(1) < 0.7 ? [feel[Math.floor(rr(2) * feel.length)]] : [],
          pain: rr(3) < 0.35 ? [pains[Math.floor(rr(4) * pains.length)]] : [],
          pcos: rr(5) < 0.45 ? [pcos[Math.floor(rr(6) * pcos.length)]] : [],
          sleepScore: 3 + Math.floor(rr(7) * 7),
          energy: ["Exhausted", "Tired", "Okay", "Energetic"][Math.floor(rr(8) * 4)],
          moodGood: rr(9) < 0.55,
          moods: [rr(9) < 0.55 ? ["Calm", "Happy", "Content"][Math.floor(rr(10) * 3)] : ["Tired", "Anxious", "Irritable"][Math.floor(rr(10) * 3)]],
          stress: 2 + Math.floor(rr(11) * 7),
          water: 3 + Math.floor(rr(12) * 6),
          movementMin: rr(13) < 0.6 ? 10 + Math.floor(rr(14) * 4) * 10 : 0,
          meals: { breakfast: rr(15) < 0.7, lunch: rr(16) < 0.7, dinner: rr(17) < 0.6 },
          hairFall: 1 + Math.floor(rr(18) * 3),
          supplementTaken: rr(19) < 0.7,
        };
      }
      const labs: LabResult[] = s.labs.length ? s.labs : [
        { id: uid(), date: addDays(t, -30), name: "Fasting glucose", value: 96, unit: "mg/dL", low: 70, high: 99 },
        { id: uid(), date: addDays(t, -30), name: "TSH", value: 2.4, unit: "mIU/L", low: 0.4, high: 4.0 },
        { id: uid(), date: addDays(t, -30), name: "Vitamin D", value: 18, unit: "ng/mL", low: 30, high: 100 },
      ];
      const answers = s.answers ? { ...s.answers, lastPeriodStart: periods[periods.length - 1].start, lastPeriodUnknown: false } : s.answers;
      return { ...s, logs, periods, labs, answers };
    });
  }, []);

  const value = useMemo(
    () => ({ ...state, setAnswers, signedIn, signOut, deleteAccount, logFor, updateLog, logPeriodStart, addLab, removeLab, requestBooking, setQuestions, updateSettings, loadSampleData }),
    [state, setAnswers, signedIn, signOut, deleteAccount, logFor, updateLog, logPeriodStart, addLab, removeLab, requestBooking, setQuestions, updateSettings, loadSampleData],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppStoreProvider");
  return v;
}

/** Today's log, always defined. */
export function useToday() {
  const app = useApp();
  return app.logs[today()] ?? emptyLog(today());
}
