import { DarkTheme, DefaultTheme, Redirect, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { ChallengesProvider } from '@/contexts/challenges-context';
import { HabitsProvider } from '@/contexts/habits-context';
import { RewardProvider } from '@/contexts/reward-context';
import { useOnboardingStatus } from '@/hooks/use-onboarding';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const onboardingComplete = useOnboardingStatus();

  useEffect(() => {
    if (onboardingComplete !== null) SplashScreen.hideAsync();
  }, [onboardingComplete]);

  if (onboardingComplete === null) return null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <HabitsProvider>
        <ChallengesProvider>
          <RewardProvider>
            <AnimatedSplashOverlay />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="onboarding" />
              <Stack.Screen name="habit-form" options={{ presentation: 'modal', headerShown: true, title: '' }} />
              <Stack.Screen name="habit/[id]" options={{ headerShown: true, title: '' }} />
              <Stack.Screen name="settings" options={{ headerShown: true, title: '' }} />
            </Stack>
            {!onboardingComplete && <Redirect href="/onboarding" />}
          </RewardProvider>
        </ChallengesProvider>
      </HabitsProvider>
    </ThemeProvider>
  );
}
