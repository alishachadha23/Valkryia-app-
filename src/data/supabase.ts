// Supabase connection: phone sign-in with a one-time code, and cloud backup of the user's data.
// Written fresh: the demo build ran in demo mode, so this part was not in it.
// With no EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY the app runs in demo mode:
// nothing leaves the phone and any 6-digit code signs in.
// With Supabase connected and EXPO_PUBLIC_OTP_ENABLED not 'true' (test builds): no SMS is sent, any
// 6 digits sign in as an anonymous Supabase user, and the typed phone number is saved in her profile row.
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isDemo = !url || !anonKey;
const otpEnabled = process.env.EXPO_PUBLIC_OTP_ENABLED === 'true';
/** Supabase is connected but real SMS codes are off: any 6 digits sign in anonymously. */
export const isTestSignIn = !isDemo && !otpEnabled;
// Test sign-in only: the number she typed, written to her profile row with the next profile save.
let testPhone: string | null = null;

export const supabase: SupabaseClient | null = isDemo
  ? null
  : createClient(url, anonKey, {
      auth: {
        storage: Platform.OS === 'web' ? undefined : AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });

type Result = { ok: true; userId?: string } | { ok: false; error: string };

const friendly = (e: unknown, fallback: string) => {
  const msg = e && typeof e === 'object' && 'message' in e ? String((e as { message: string }).message) : '';
  if (/rate|too many/i.test(msg)) return 'Too many tries. Please wait a minute and try again.';
  if (/expired|invalid/i.test(msg)) return 'That code didn\'t work. Check it or ask for a new one.';
  return fallback;
};

/** phone: 10 digits without +91 */
export async function sendOtp(phone: string): Promise<Result> {
  if (!supabase) return { ok: true };
  if (isTestSignIn) return { ok: true }; // test build: no SMS
  const { error } = await supabase.auth.signInWithOtp({ phone: `+91${phone}` });
  return error ? { ok: false, error: friendly(error, "Couldn't send the code. Try again.") } : { ok: true };
}

export async function verifyOtp(phone: string, code: string): Promise<Result> {
  if (!supabase) return code.length === 6 ? { ok: true, userId: 'demo-user' } : { ok: false, error: 'Enter all 6 digits.' };
  if (code.length !== 6) return { ok: false, error: 'Enter all 6 digits.' };
  if (isTestSignIn) {
    if (!/^\d{6}$/.test(code)) return { ok: false, error: 'Enter all 6 digits.' };
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.user) return { ok: false, error: friendly(error, "Couldn't sign in. Check your connection and try again.") };
    testPhone = `+91${phone}`;
    return { ok: true, userId: data.user.id };
  }
  const { data, error } = await supabase.auth.verifyOtp({ phone: `+91${phone}`, token: code, type: 'sms' });
  if (error || !data.user) return { ok: false, error: friendly(error, "That code didn't work. Check it or ask for a new one.") };
  return { ok: true, userId: data.user.id };
}

export async function signOutRemote() {
  if (!supabase) return;
  testPhone = null;
  await supabase.auth.signOut().catch(() => {});
}

// Writes are fire and forget: the phone copy is the source of truth, the cloud is a backup.
const quiet = (p: PromiseLike<{ error: unknown }>) => {
  Promise.resolve(p)
    .then((r) => { if (r?.error && __DEV__) console.warn('[supabase]', r.error); })
    .catch((e) => { if (__DEV__) console.warn('[supabase]', e); });
};

export function syncProfile(userId: string, answers: unknown, settings: unknown, questions: unknown) {
  if (!supabase) return;
  quiet(
    supabase.from('profiles').upsert({
      user_id: userId, answers, settings, questions, updated_at: new Date().toISOString(),
      ...(testPhone ? { phone: testPhone } : {}),
    }),
  );
}

// Sample data (demo mode's "Load sample data") is marked sample: true and is never uploaded.
const isSample = (x: unknown) => !!x && typeof x === 'object' && (x as { sample?: boolean }).sample === true;

export function syncLog(userId: string, log: { date: string }) {
  if (!supabase) return;
  if (isSample(log)) return;
  quiet(supabase.from('daily_logs').upsert({ user_id: userId, date: log.date, data: log, updated_at: new Date().toISOString() }));
}

// end_date needs supabase/2026-12-27_period_end.sql. Until that has been run, the upsert with end_date
// fails, and the starts are saved without it (as before).
let hasEndDate = true;
export function syncPeriods(userId: string, periods: { start: string; end?: string | null; sample?: boolean }[]) {
  if (!supabase) return;
  const real = periods.filter((p) => !isSample(p));
  if (!real.length) return;
  const startsOnly = () =>
    supabase!
      .from('periods')
      .upsert(real.map((p) => ({ user_id: userId, start: p.start })), { onConflict: 'user_id,start', ignoreDuplicates: true });
  if (!hasEndDate) return quiet(startsOnly());
  Promise.resolve(
    supabase
      .from('periods')
      .upsert(real.map((p) => ({ user_id: userId, start: p.start, end_date: p.end ?? null })), { onConflict: 'user_id,start' }),
  )
    .then((r) => {
      if (r.error && /end_date/.test(String((r.error as { message?: string }).message))) {
        hasEndDate = false;
        quiet(startsOnly());
      } else if (r.error && __DEV__) console.warn('[supabase]', r.error);
    })
    .catch((e) => { if (__DEV__) console.warn('[supabase]', e); });
}

type Lab = { id: string; date: string; name: string; value: number; unit: string; low?: number | null; high?: number | null };
export function syncLab(userId: string, lab: Lab, remove = false) {
  if (!supabase) return;
  if (isSample(lab)) return;
  if (remove) quiet(supabase.from('labs').delete().eq('user_id', userId).eq('id', lab.id));
  else
    quiet(
      supabase.from('labs').upsert({
        id: lab.id, user_id: userId, date: lab.date, name: lab.name, value: lab.value, unit: lab.unit, low: lab.low ?? null, high: lab.high ?? null,
      }),
    );
}

type Booking = { id: string; specialist: string; callType: string; preferredSlot: string; shareSummary: boolean; status: string; createdAt: string };
export function syncBooking(userId: string, b: Booking) {
  if (!supabase) return;
  quiet(
    supabase.from('bookings').upsert({
      id: b.id, user_id: userId, specialist: b.specialist, call_type: b.callType, preferred_slot: b.preferredSlot,
      share_summary: b.shareSummary, status: b.status, created_at: b.createdAt,
    }),
  );
}

/** Everything saved for this user, or null if there is nothing yet. */
export async function pullAll(userId: string) {
  if (!supabase) return null;
  const [profile, logs, periods, labs, bookings] = await Promise.all([
    supabase.from('profiles').select('answers, settings, questions').eq('user_id', userId).maybeSingle(),
    supabase.from('daily_logs').select('date, data').eq('user_id', userId),
    supabase.from('periods').select('*').eq('user_id', userId).order('start'),
    supabase.from('labs').select('id, date, name, value, unit, low, high').eq('user_id', userId).order('date'),
    supabase.from('bookings').select('*').eq('user_id', userId).order('created_at'),
  ]);
  const err = profile.error || logs.error || periods.error || labs.error || bookings.error;
  if (err) throw err;
  if (!profile.data?.answers) return null;
  return {
    answers: profile.data.answers,
    settings: profile.data.settings ?? {},
    questions: profile.data.questions ?? [],
    logs: Object.fromEntries((logs.data ?? []).map((r) => [r.date, { ...r.data, date: r.date }])),
    periods: (periods.data ?? []).map((r) => ({ start: r.start, end: r.end_date ?? null })),
    labs: (labs.data ?? []).map((r) => ({ ...r, value: Number(r.value), low: r.low == null ? null : Number(r.low), high: r.high == null ? null : Number(r.high) })),
    bookings: (bookings.data ?? []).map((r) => ({
      id: r.id, specialist: r.specialist, callType: r.call_type, preferredSlot: r.preferred_slot,
      shareSummary: r.share_summary, status: r.status, createdAt: r.created_at,
    })),
  };
}

/** Deletes every row and the sign-in account (see delete_my_account in supabase/schema.sql). */
export async function deleteAccountRemote(): Promise<Result> {
  if (!supabase) return { ok: true };
  const { error } = await supabase.rpc('delete_my_account');
  if (error) return { ok: false, error: "Couldn't delete your account. Check your connection and try again." };
  await supabase.auth.signOut().catch(() => {});
  return { ok: true };
}
