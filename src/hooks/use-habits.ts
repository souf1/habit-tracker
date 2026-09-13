export type HabitKind = 'check' | 'volume';

export type Habit = {
  id: string;
  name: string;
  emoji: string;
  kind: HabitKind;
  targetCount: number;
  unit?: string;
  progress: Record<string, number>;
  challengeId?: string;
  createdAt: string;
};

export const HABITS_STORAGE_KEY = 'habits-v2';
export const LEGACY_HABITS_STORAGE_KEY = 'habits-v1';

export type LegacyHabit = { id: string; name: string; emoji: string; completedDates: string[] };

export const DEFAULT_HABITS: Habit[] = [
  {
    id: 'drink-water',
    name: 'Drink water',
    emoji: '💧',
    kind: 'volume',
    targetCount: 4,
    unit: 'glasses',
    progress: {},
    createdAt: new Date().toISOString(),
  },
  {
    id: 'read',
    name: 'Read 10 pages',
    emoji: '📖',
    kind: 'check',
    targetCount: 1,
    progress: {},
    createdAt: new Date().toISOString(),
  },
  {
    id: 'exercise',
    name: 'Move for 20 min',
    emoji: '🏃',
    kind: 'check',
    targetCount: 1,
    progress: {},
    createdAt: new Date().toISOString(),
  },
];

export function todayKey() {
  return dateKeyDaysAgo(0);
}

export function dateKeyDaysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return toDateKey(d);
}

export function toDateKey(d: Date) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parses a "YYYY-MM-DD" key as a local-time Date — the plain `new Date(str)` form parses as UTC. */
export function parseDateKey(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function isDoneOn(habit: Habit, dateKey: string) {
  return (habit.progress[dateKey] ?? 0) >= habit.targetCount;
}

export function getStreak(habit: Habit) {
  let streak = 0;
  let offset = isDoneOn(habit, todayKey()) ? 0 : 1;
  while (isDoneOn(habit, dateKeyDaysAgo(offset))) {
    streak += 1;
    offset += 1;
  }
  return streak;
}

export function migrateLegacyHabit(legacy: LegacyHabit): Habit {
  return {
    id: legacy.id,
    name: legacy.name,
    emoji: legacy.emoji,
    kind: 'check',
    targetCount: 1,
    progress: Object.fromEntries(legacy.completedDates.map((d) => [d, 1])),
    createdAt: new Date().toISOString(),
  };
}
