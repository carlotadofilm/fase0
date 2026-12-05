// Programa en el iPhone los avisos que calcula core/reminders.ts. En la vista web no hace nada.
import { Platform } from 'react-native';
import type { Reminder } from '../core/reminders.ts';

export const nativeNotifications = Platform.OS !== 'web';

async function lib() {
  return await import('expo-notifications');
}

export async function askPermission(): Promise<boolean> {
  if (!nativeNotifications) return false;
  const N = await lib();
  const cur = await N.getPermissionsAsync();
  if (cur.granted) return true;
  const res = await N.requestPermissionsAsync();
  return res.granted;
}

/** Sustituye los avisos programados por los del plan de hoy. Idempotente. */
export async function syncReminders(day: string, reminders: Reminder[]): Promise<void> {
  if (!nativeNotifications) return;
  const N = await lib();
  N.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  await N.cancelAllScheduledNotificationsAsync();
  const [y, m, d] = day.split('-').map(Number);
  for (const r of reminders) {
    const [hh, mm] = r.time.split(':').map(Number);
    const date = new Date(y, m - 1, d, hh, mm);
    if (date.getTime() <= Date.now()) continue;
    await N.scheduleNotificationAsync({
      identifier: r.id,
      content: { title: r.title, body: r.body, sound: false },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date },
    });
  }
}
