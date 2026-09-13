import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import {
  DEFAULT_HABITS,
  HABITS_STORAGE_KEY,
  LEGACY_HABITS_STORAGE_KEY,
  migrateLegacyHabit,
  todayKey,
  type Habit,
  type HabitKind,
  type LegacyHabit,
} from '@/hooks/use-habits';

type HabitInput = { name: string; emoji: string; kind: HabitKind; targetCount: number; unit?: string };

type HabitsContextValue = {
  habits: Habit[];
  loading: boolean;
  addHabit: (input: HabitInput) => Habit;
  updateHabit: (id: string, input: HabitInput) => void;
  removeHabit: (id: string) => void;
  attachChallenge: (id: string, challengeId: string | undefined) => void;
  logToday: (id: string) => boolean;
};

const HabitsContext = createContext<HabitsContextValue | null>(null);

async function loadHabits(): Promise<Habit[]> {
  const raw = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
  if (raw) return JSON.parse(raw) as Habit[];

  const legacyRaw = await AsyncStorage.getItem(LEGACY_HABITS_STORAGE_KEY);
  if (legacyRaw) {
    const legacyHabits = JSON.parse(legacyRaw) as LegacyHabit[];
    return legacyHabits.map(migrateLegacyHabit);
  }

  return DEFAULT_HABITS;
}

export function HabitsProvider({ children }: { children: ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHabits()
      .then(setHabits)
      .finally(() => setLoading(false));
  }, []);

  const addHabit = useCallback(
    (input: HabitInput) => {
      const habit: Habit = {
        id: `${Date.now()}`,
        name: input.name.trim(),
        emoji: input.emoji,
        kind: input.kind,
        targetCount: input.kind === 'check' ? 1 : Math.max(1, input.targetCount),
        unit: input.kind === 'volume' ? input.unit : undefined,
        progress: {},
        createdAt: new Date().toISOString(),
      };
      setHabits((prev) => {
        const next = [...prev, habit];
        AsyncStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(next));
        return next;
      });
      return habit;
    },
    [],
  );

  const updateHabit = useCallback((id: string, input: HabitInput) => {
    setHabits((prev) => {
      const next = prev.map((h) =>
        h.id === id
          ? {
              ...h,
              name: input.name.trim(),
              emoji: input.emoji,
              kind: input.kind,
              targetCount: input.kind === 'check' ? 1 : Math.max(1, input.targetCount),
              unit: input.kind === 'volume' ? input.unit : undefined,
            }
          : h,
      );
      AsyncStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const removeHabit = useCallback((id: string) => {
    setHabits((prev) => {
      const next = prev.filter((h) => h.id !== id);
      AsyncStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const attachChallenge = useCallback((id: string, challengeId: string | undefined) => {
    setHabits((prev) => {
      const next = prev.map((h) => (h.id === id ? { ...h, challengeId } : h));
      AsyncStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  /** Logs one unit of progress for today. Returns whether this log just completed today's target. */
  const logToday = useCallback((id: string): boolean => {
    const key = todayKey();
    let justCompleted = false;
    setHabits((prev) => {
      const next = prev.map((h) => {
        if (h.id !== id) return h;
        const current = h.progress[key] ?? 0;
        const wasDone = current >= h.targetCount;
        const nextCount = h.kind === 'check' ? (wasDone ? 0 : 1) : current + 1;
        const nowDone = nextCount >= h.targetCount;
        justCompleted = !wasDone && nowDone;
        return { ...h, progress: { ...h.progress, [key]: nextCount } };
      });
      AsyncStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    return justCompleted;
  }, []);

  return (
    <HabitsContext.Provider value={{ habits, loading, addHabit, updateHabit, removeHabit, attachChallenge, logToday }}>
      {children}
    </HabitsContext.Provider>
  );
}

export function useHabits() {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error('useHabits must be used within a HabitsProvider');
  return { ...ctx, todayKey: todayKey() };
}
