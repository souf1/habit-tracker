import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { CHALLENGES_STORAGE_KEY, type Challenge } from '@/hooks/use-challenges';
import { todayKey } from '@/hooks/use-habits';

type ChallengesContextValue = {
  challenges: Challenge[];
  loading: boolean;
  startChallenge: (habitId: string, lengthDays: number) => Challenge;
  removeChallenge: (id: string) => void;
};

const ChallengesContext = createContext<ChallengesContextValue | null>(null);

export function ChallengesProvider({ children }: { children: ReactNode }) {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(CHALLENGES_STORAGE_KEY)
      .then((raw) => setChallenges(raw ? (JSON.parse(raw) as Challenge[]) : []))
      .finally(() => setLoading(false));
  }, []);

  const startChallenge = useCallback((habitId: string, lengthDays: number) => {
    const challenge: Challenge = {
      id: `${Date.now()}`,
      habitId,
      lengthDays,
      startDate: todayKey(),
    };
    setChallenges((prev) => {
      const next = [...prev, challenge];
      AsyncStorage.setItem(CHALLENGES_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    return challenge;
  }, []);

  const removeChallenge = useCallback((id: string) => {
    setChallenges((prev) => {
      const next = prev.filter((c) => c.id !== id);
      AsyncStorage.setItem(CHALLENGES_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <ChallengesContext.Provider value={{ challenges, loading, startChallenge, removeChallenge }}>
      {children}
    </ChallengesContext.Provider>
  );
}

export function useChallenges() {
  const ctx = useContext(ChallengesContext);
  if (!ctx) throw new Error('useChallenges must be used within a ChallengesProvider');
  return ctx;
}
