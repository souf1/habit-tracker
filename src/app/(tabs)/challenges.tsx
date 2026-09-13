import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DayGrid } from '@/components/day-grid';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useChallenges } from '@/contexts/challenges-context';
import { useHabits } from '@/contexts/habits-context';
import { challengeStatus, type Challenge } from '@/hooks/use-challenges';
import { type Habit } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';

const LENGTH_OPTIONS = [3, 7, 14];

export default function ChallengesScreen() {
  const { habits, attachChallenge } = useHabits();
  const { challenges, startChallenge, removeChallenge } = useChallenges();
  const theme = useTheme();

  const [pickedHabitId, setPickedHabitId] = useState<string | undefined>(habits[0]?.id);
  const [pickedLength, setPickedLength] = useState(3);

  const active = challenges
    .map((challenge) => ({ challenge, habit: habits.find((h) => h.id === challenge.habitId) }))
    .filter((entry): entry is { challenge: Challenge; habit: Habit } => !!entry.habit);

  const availableHabits = habits.filter((h) => !h.challengeId);

  const handleStart = () => {
    if (!pickedHabitId) return;
    const challenge = startChallenge(pickedHabitId, pickedLength);
    attachChallenge(pickedHabitId, challenge.id);
  };

  const handleEnd = (challenge: Challenge, habit: Habit) => {
    removeChallenge(challenge.id);
    attachChallenge(habit.id, undefined);
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <ThemedText type="title" style={styles.title}>
            Challenges
          </ThemedText>

          {active.length === 0 && (
            <ThemedText themeColor="textSecondary" style={styles.emptyText}>
              No active challenge. Commit to a habit for a few days straight and watch your consistency add up.
            </ThemedText>
          )}

          {active.map(({ challenge, habit }) => {
            const status = challengeStatus(challenge, habit);
            return (
              <ThemedView key={challenge.id} type="backgroundElement" style={styles.card}>
                <ThemedText type="smallBold">
                  {habit.emoji} {habit.name} — {challenge.lengthDays}-day challenge
                </ThemedText>
                <DayGrid days={status.days} />
                {status.isFinished ? (
                  <>
                    <ThemedText type="small" themeColor="textSecondary">
                      You completed {status.completedCount} of {challenge.lengthDays} days. Nice work looking back at it!
                    </ThemedText>
                    <Pressable style={styles.secondaryButton} onPress={() => handleEnd(challenge, habit)}>
                      <ThemedText type="smallBold">Start another</ThemedText>
                    </Pressable>
                  </>
                ) : (
                  <ThemedText type="small" themeColor="textSecondary">
                    {status.completedCount} of {challenge.lengthDays} days done so far.
                  </ThemedText>
                )}
              </ThemedView>
            );
          })}

          {availableHabits.length > 0 && (
            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedText type="smallBold">Start a new challenge</ThemedText>

              <View style={styles.habitPickRow}>
                {availableHabits.map((habit) => (
                  <Pressable
                    key={habit.id}
                    onPress={() => setPickedHabitId(habit.id)}
                    style={[
                      styles.habitOption,
                      { backgroundColor: theme.backgroundSelected },
                      pickedHabitId === habit.id && styles.optionSelected,
                    ]}>
                    <ThemedText>
                      {habit.emoji} {habit.name}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>

              <View style={styles.lengthRow}>
                {LENGTH_OPTIONS.map((length) => (
                  <Pressable
                    key={length}
                    onPress={() => setPickedLength(length)}
                    style={[
                      styles.lengthOption,
                      { backgroundColor: theme.backgroundSelected },
                      pickedLength === length && styles.optionSelected,
                    ]}>
                    <ThemedText>{length} days</ThemedText>
                  </Pressable>
                ))}
              </View>

              <Pressable style={styles.primaryButton} disabled={!pickedHabitId} onPress={handleStart}>
                <ThemedText style={styles.primaryButtonText}>Start challenge</ThemedText>
              </Pressable>
            </ThemedView>
          )}
        </ScrollView>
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
  scroll: {
    paddingBottom: BottomTabInset + Spacing.three,
    gap: Spacing.three,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
  },
  emptyText: {
    paddingVertical: Spacing.four,
  },
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  habitPickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  habitOption: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  lengthRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  lengthOption: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  optionSelected: {
    borderWidth: 2,
    borderColor: '#3c87f7',
  },
  primaryButton: {
    backgroundColor: '#3c87f7',
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    alignItems: 'center',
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
