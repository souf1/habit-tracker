import { dateKeyDaysAgo, isDoneOn, parseDateKey, toDateKey, todayKey, type Habit } from '@/hooks/use-habits';

export type Challenge = {
  id: string;
  habitId: string;
  lengthDays: number;
  startDate: string;
};

export const CHALLENGES_STORAGE_KEY = 'challenges-v1';

/** Day keys for a challenge window, oldest first, capped at today. */
export function challengeDayKeys(challenge: Challenge) {
  const start = parseDateKey(challenge.startDate);
  const keys: string[] = [];
  for (let i = 0; i < challenge.lengthDays; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    keys.push(toDateKey(d));
  }
  return keys;
}

export function challengeStatus(challenge: Challenge, habit: Habit) {
  const days = challengeDayKeys(challenge);
  const today = todayKey();
  const completedCount = days.filter((key) => isDoneOn(habit, key)).length;
  const lastDay = days[days.length - 1];
  const isFinished = today > lastDay;
  const currentDayIndex = days.indexOf(today);
  return {
    days: days.map((key) => ({
      key,
      done: isDoneOn(habit, key),
      isToday: key === today,
      isFuture: key > today,
    })),
    completedCount,
    isFinished,
    currentDayIndex,
  };
}

/** Recent history for a habit, oldest first — used by both the challenge recap and Habit Detail. */
export function recentHistory(habit: Habit, days: number) {
  const keys = Array.from({ length: days }, (_, i) => dateKeyDaysAgo(days - 1 - i));
  return keys.map((key) => ({ key, done: isDoneOn(habit, key), count: habit.progress[key] ?? 0 }));
}
