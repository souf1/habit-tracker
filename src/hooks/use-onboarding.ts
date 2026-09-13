import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export const ONBOARDING_STORAGE_KEY = 'onboarding-complete-v1';

export function useOnboardingStatus() {
  const [isComplete, setIsComplete] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_STORAGE_KEY).then((raw) => setIsComplete(raw === 'true'));
  }, []);

  return isComplete;
}
