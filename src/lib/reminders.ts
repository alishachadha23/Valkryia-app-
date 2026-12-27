// Local notifications for the reminders in Settings. Nothing is sent to a server.
// Written fresh: the demo build was for the web, where these do nothing.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

type ReminderSettings = {
  logReminder: boolean;
  periodReminder: boolean;
  supplementReminder: boolean;
  waterReminder: boolean;
  supplementName?: string;
};

const CHANNEL = 'reminders';
const TAG = { log: 'log', supplement: 'supplement', water: 'water', period: 'period' } as const;

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

async function ready(ask: boolean) {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: '#C9587F',
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!ask || !current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

async function cancelTag(tag: string) {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    all.filter((n) => n.content.data?.tag === tag).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

const daily = (tag: string, title: string, body: string, hour: number, minute: number) =>
  Notifications.scheduleNotificationAsync({
    content: { title, body, data: { tag } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL },
  });

export const REMINDER_KEYS = ['logReminder', 'periodReminder', 'supplementReminder', 'waterReminder'] as const;
export const ALL_REMINDERS_OFF = { logReminder: false, periodReminder: false, supplementReminder: false, waterReminder: false };

/** True when Android lets the app show notifications. Never asks. */
export async function notificationsAllowed() {
  if (Platform.OS === 'web') return false;
  return (await Notifications.getPermissionsAsync()).granted;
}

/** Shows the Android permission prompt if it can still be shown. Returns whether notifications are allowed. */
export async function askForNotifications() {
  return ready(true);
}

/** Matches the scheduled reminders to the settings. Never shows the permission prompt. */
export async function applyReminders(s: ReminderSettings) {
  if (Platform.OS === 'web') return;
  const ok = await ready(false);
  await Promise.all([cancelTag(TAG.log), cancelTag(TAG.supplement), cancelTag(TAG.water)]);
  if (!s.periodReminder) await cancelTag(TAG.period);
  if (!ok) return;
  if (s.logReminder) await daily(TAG.log, 'How was today?', 'Take a moment to log how you feel.', 20, 30);
  if (s.supplementReminder) {
    const name = s.supplementName?.trim();
    await daily(TAG.supplement, 'Supplement reminder', name ? `Time for your ${name}.` : 'Time for your supplement.', 9, 0);
  }
  if (s.waterReminder) {
    for (const [h, m] of [[11, 0], [15, 0], [18, 30]] as const) await daily(TAG.water, 'Water break', 'A glass of water now?', h, m);
  }
}

/** A heads-up 2 days before the predicted period, at 9:00 am. */
export async function schedulePeriodHeadsUp(nextPeriod: Date | null | undefined, enabled: boolean) {
  if (Platform.OS === 'web') return;
  await cancelTag(TAG.period);
  if (!enabled || !nextPeriod) return;
  const when = new Date(nextPeriod);
  when.setDate(when.getDate() - 2);
  when.setHours(9, 0, 0, 0);
  if (when.getTime() <= Date.now()) return;
  if (!(await ready(false))) return;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Your period may start soon', body: 'Based on your recent cycles, it could begin in about 2 days.', data: { tag: TAG.period } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL },
  });
}
