import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const STORAGE_REMINDER_ID = '@gymbro:reminderNotificationId';
const STORAGE_REMINDER_TIME = '@gymbro:reminderTime';

let handlerConfigured = false;

export function configureNotificationsOnce() {
  if (handlerConfigured) return;
  handlerConfigured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      // Avoid noisy notifications during dev refresh / while app is open.
      // Background notifications will still appear normally.
      shouldShowAlert: false,
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    // Ensure a default channel exists.
    Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: null,
      enableVibrate: false,
    }).catch(() => {});
  }
}

async function ensurePermissions() {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) return true;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function cancelDailyWorkoutReminder() {
  try {
    const existingId = await AsyncStorage.getItem(STORAGE_REMINDER_ID);
    if (existingId) {
      await Notifications.cancelScheduledNotificationAsync(existingId);
      await AsyncStorage.removeItem(STORAGE_REMINDER_ID);
    }
    await AsyncStorage.removeItem(STORAGE_REMINDER_TIME);
  } catch (e) {
    console.error('[notifications] cancel failed', e);
  }
}

export async function scheduleDailyWorkoutReminder(reminderTime: string) {
  // reminderTime: 'HH:MM' or 'disabled'
  if (!reminderTime || reminderTime === 'disabled') {
    await cancelDailyWorkoutReminder();
    return { scheduled: false, reason: 'disabled' as const };
  }

  const [hStr, mStr] = reminderTime.split(':');
  const hour = Number(hStr);
  const minute = Number(mStr);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) {
    return { scheduled: false, reason: 'invalid_time' as const };
  }

  try {
    configureNotificationsOnce();

    const granted = await ensurePermissions();
    if (!granted) {
      return { scheduled: false, reason: 'no_permission' as const };
    }

    // Avoid rescheduling on every Fast Refresh / reload.
    const existingId = await AsyncStorage.getItem(STORAGE_REMINDER_ID);
    const existingTime = await AsyncStorage.getItem(STORAGE_REMINDER_TIME);
    if (existingId && existingTime === reminderTime) {
      return { scheduled: true, reason: 'already_scheduled' as const };
    }

    // Replace previous schedule if time changed
    if (existingId) {
      try {
        await Notifications.cancelScheduledNotificationAsync(existingId);
      } catch {}
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Hora do treino',
        body: 'Bora treinar hoje?',
        sound: false,
      },
      trigger: {
        hour,
        minute,
        repeats: true,
        channelId: Platform.OS === 'android' ? 'default' : undefined,
      } as any,
    });

    await AsyncStorage.setItem(STORAGE_REMINDER_ID, id);
    await AsyncStorage.setItem(STORAGE_REMINDER_TIME, reminderTime);
    return { scheduled: true, reason: 'scheduled' as const };
  } catch (e) {
    console.error('[notifications] schedule failed', e);
    return { scheduled: false, reason: 'error' as const };
  }
}
