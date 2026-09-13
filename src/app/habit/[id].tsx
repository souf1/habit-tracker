import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HistoryBars } from '@/components/history-bars';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useChallenges } from '@/contexts/challenges-context';
import { useHabits } from '@/contexts/habits-context';
import { challengeStatus, recentHistory } from '@/hooks/use-challenges';
import { getStreak } from '@/hooks/use-habits';
import { DayGrid } from '@/components/day-grid';

export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { habits } = useHabits();
  const { challenges } = useChallenges();
  const router = useRouter();

  const habit = habits.find((h) => h.id === id);
  const challenge = challenges.find((c) => c.id === habit?.challengeId);

  if (!habit) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <ThemedText themeColor="textSecondary">Habit not found.</ThemedText>
        </SafeAreaView>
      </ThemedView>
    );
  }

  const streak = getStreak(habit);
  const history = recentHistory(habit, 7);
  const bestStreak = computeBestStreak(history.map((h) => h.done));

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
        <ThemedView style={styles.header}>
          <ThemedText style={styles.emoji}>{habit.emoji}</ThemedText>
          <ThemedText type="title" style={styles.title}>
            {habit.name}
          </ThemedText>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.statsRow}>
          <Stat label="Current streak" value={`🔥 ${streak}`} />
          <Stat label="Best (7d)" value={`${bestStreak}`} />
          <Stat label="Target" value={habit.kind === 'check' ? 'Daily' : `${habit.targetCount}${habit.unit ? ` ${habit.unit}` : ''}/day`} />
        </ThemedView>

        <ThemedText type="smallBold" style={styles.sectionLabel}>
          Last 7 days
        </ThemedText>
        <HistoryBars history={history} targetCount={habit.targetCount} />

        {challenge && (
          <>
            <ThemedText type="smallBold" style={styles.sectionLabel}>
              Challenge progress
            </ThemedText>
            <DayGrid days={challengeStatus(challenge, habit).days} />
          </>
        )}

        <Pressable style={styles.editButton} onPress={() => router.push(`/habit-form?id=${habit.id}`)}>
          <ThemedText style={styles.editButtonText}>Edit habit</ThemedText>
        </Pressable>
      </SafeAreaView>
    </ThemedView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <ThemedView style={styles.stat}>
      <ThemedText type="smallBold">{value}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </ThemedView>
  );
}

function computeBestStreak(doneFlags: boolean[]) {
  let best = 0;
  let current = 0;
  for (const done of doneFlags) {
    current = done ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return best;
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
  },
  emoji: {
    fontSize: 32,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: Spacing.three,
    padding: Spacing.three,
  },
  stat: {
    alignItems: 'center',
    gap: Spacing.half,
  },
  sectionLabel: {
    paddingTop: Spacing.four,
    paddingBottom: Spacing.two,
  },
  editButton: {
    marginTop: Spacing.five,
    borderRadius: Spacing.two,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    backgroundColor: '#3c87f7',
  },
  editButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
});
