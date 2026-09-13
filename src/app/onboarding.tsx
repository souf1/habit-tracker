import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useChallenges } from '@/contexts/challenges-context';
import { useHabits } from '@/contexts/habits-context';
import { ONBOARDING_STORAGE_KEY } from '@/hooks/use-onboarding';
import { useReminders } from '@/hooks/use-reminders';
import { useTheme } from '@/hooks/use-theme';

const EMOJI_OPTIONS = ['✅', '💧', '📖', '🏃', '🧘', '🥗'];
const STEP_COUNT = 4;

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(EMOJI_OPTIONS[0]);
  const [wantsChallenge, setWantsChallenge] = useState(true);
  const [createdHabitId, setCreatedHabitId] = useState<string | undefined>();

  const { addHabit, attachChallenge } = useHabits();
  const { startChallenge } = useChallenges();
  const { setEnabled } = useReminders();
  const theme = useTheme();
  const router = useRouter();

  const finish = async () => {
    await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    router.replace('/');
  };

  const handleCreateHabit = () => {
    if (!name.trim()) return;
    const habit = addHabit({ name, emoji, kind: 'check', targetCount: 1 });
    setCreatedHabitId(habit.id);
    setStep(2);
  };

  const handleChallengeStep = () => {
    if (wantsChallenge && createdHabitId) {
      const challenge = startChallenge(createdHabitId, 3);
      attachChallenge(createdHabitId, challenge.id);
    }
    setStep(3);
  };

  const handleEnableReminders = async () => {
    await setEnabled(true);
    finish();
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.dots}>
          {Array.from({ length: STEP_COUNT }).map((_, i) => (
            <View key={i} style={[styles.dot, { backgroundColor: i === step ? '#3c87f7' : theme.backgroundElement }]} />
          ))}
        </View>

        {step === 0 && (
          <View style={styles.stepContent}>
            <ThemedText style={styles.hero}>🎯</ThemedText>
            <ThemedText type="title" style={styles.title}>
              Build habits that stick
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.body}>
              Track daily habits, earn a little reward every time you show up, and take on short
              challenges to build momentum.
            </ThemedText>
            <Pressable style={styles.primaryButton} onPress={() => setStep(1)}>
              <ThemedText style={styles.primaryButtonText}>Get started</ThemedText>
            </Pressable>
          </View>
        )}

        {step === 1 && (
          <View style={styles.stepContent}>
            <ThemedText type="title" style={styles.title}>
              What’s one habit you want to build?
            </ThemedText>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Meditate"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
              autoFocus
            />
            <View style={styles.emojiRow}>
              {EMOJI_OPTIONS.map((option) => (
                <Pressable
                  key={option}
                  onPress={() => setEmoji(option)}
                  style={[
                    styles.emojiOption,
                    { backgroundColor: theme.backgroundSelected },
                    emoji === option && styles.emojiOptionSelected,
                  ]}>
                  <ThemedText style={styles.emojiText}>{option}</ThemedText>
                </Pressable>
              ))}
            </View>
            <Pressable style={[styles.primaryButton, !name.trim() && styles.primaryButtonDisabled]} disabled={!name.trim()} onPress={handleCreateHabit}>
              <ThemedText style={styles.primaryButtonText}>Continue</ThemedText>
            </Pressable>
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContent}>
            <ThemedText style={styles.hero}>🔥</ThemedText>
            <ThemedText type="title" style={styles.title}>
              Try a 3-day challenge?
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.body}>
              Commit to {name || 'your habit'} for the next 3 days. You’ll see your consistency laid
              out day by day.
            </ThemedText>
            <View style={styles.choiceRow}>
              <Pressable
                style={[styles.choiceOption, { backgroundColor: theme.backgroundSelected }, wantsChallenge && styles.choiceSelected]}
                onPress={() => setWantsChallenge(true)}>
                <ThemedText type="smallBold">Yes, I’m in</ThemedText>
              </Pressable>
              <Pressable
                style={[styles.choiceOption, { backgroundColor: theme.backgroundSelected }, !wantsChallenge && styles.choiceSelected]}
                onPress={() => setWantsChallenge(false)}>
                <ThemedText type="smallBold">Not now</ThemedText>
              </Pressable>
            </View>
            <Pressable style={styles.primaryButton} onPress={handleChallengeStep}>
              <ThemedText style={styles.primaryButtonText}>Continue</ThemedText>
            </Pressable>
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepContent}>
            <ThemedText style={styles.hero}>🔔</ThemedText>
            <ThemedText type="title" style={styles.title}>
              Stay on track
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.body}>
              A once-a-day reminder helps you keep the streak alive. You can change or turn this off
              anytime in Settings.
            </ThemedText>
            <Pressable style={styles.primaryButton} onPress={handleEnableReminders}>
              <ThemedText style={styles.primaryButtonText}>Enable reminders</ThemedText>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={finish}>
              <ThemedText type="smallBold" themeColor="textSecondary">
                Maybe later
              </ThemedText>
            </Pressable>
          </View>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingTop: Spacing.four,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stepContent: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.three,
  },
  hero: {
    fontSize: 56,
    textAlign: 'center',
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    textAlign: 'center',
  },
  body: {
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 22,
  },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 18,
  },
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  emojiOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiOptionSelected: {
    borderWidth: 2,
    borderColor: '#3c87f7',
  },
  emojiText: {
    fontSize: 22,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  choiceOption: {
    flex: 1,
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  choiceSelected: {
    borderColor: '#3c87f7',
  },
  primaryButton: {
    backgroundColor: '#3c87f7',
    borderRadius: Spacing.two,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.4,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
});
