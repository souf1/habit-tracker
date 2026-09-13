import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

export type ReminderSettings = {
  enabled: boolean;
  hour: number;
  minute: number;
};

const STORAGE_KEY = 'reminder-settings-v1';
const NOTIFICATION_IDENTIFIER = 'daily-habit-reminder';

const DEFAULT_SETTINGS: ReminderSettings = { enabled: false, hour: 18, minute: 0 };

export function useReminders() {
  const [settings, setSettings] = useState<ReminderSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setSettings(JSON.parse(raw) as ReminderSettings);
      })
      .finally(() => setLoading(false));
  }, []);

  const persist = useCallback((next: ReminderSettings) => {
    setSettings(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const requestPermission = useCallback(async () => {
    const existing = await Notifications.getPermissionsAsync();
    if (existing.granted) return true;
    const requested = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: true, allowSound: true },
    });
    return requested.granted;
  }, []);

  const scheduleDaily = useCallback(async (hour: number, minute: number) => {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('habit-reminders', {
        name: 'Habit reminders',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_IDENTIFIER).catch(() => {});
    await Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION_IDENTIFIER,
      content: {
        title: 'Time to check in 👋',
        body: "Don't forget the habits you set your mind to today.",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  }, []);

  const setEnabled = useCallback(
    async (enabled: boolean) => {
      if (enabled) {
        const granted = await requestPermission();
        if (!granted) return false;
        await scheduleDaily(settings.hour, settings.minute);
      } else {
        await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_IDENTIFIER).catch(() => {});
      }
      persist({ ...settings, enabled });
      return true;
    },
    [persist, requestPermission, scheduleDaily, settings],
  );

  const setTime = useCallback(
    async (hour: number, minute: number) => {
      persist({ ...settings, hour, minute });
      if (settings.enabled) await scheduleDaily(hour, minute);
    },
    [persist, scheduleDaily, settings],
  );

  return { settings, loading, setEnabled, setTime, requestPermission, scheduleDaily };
}
