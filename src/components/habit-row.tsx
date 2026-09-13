import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useReward } from '@/contexts/reward-context';
import { getStreak, isDoneOn, todayKey, type Habit } from '@/hooks/use-habits';

type HabitRowProps = {
  habit: Habit;
  onLog: () => boolean;
  onPress?: () => void;
  onRemove?: () => void;
};

export function HabitRow({ habit, onLog, onPress, onRemove }: HabitRowProps) {
  const { celebrate } = useReward();
  const streak = getStreak(habit);
  const doneToday = isDoneOn(habit, todayKey());
  const countToday = habit.progress[todayKey()] ?? 0;

  const handleLog = () => {
    const justCompleted = onLog();
    celebrate(justCompleted ? 'complete' : 'tap');
  };

  return (
    <ThemedView type="backgroundElement" style={styles.row}>
      <Pressable onPress={onPress} style={styles.pressableArea} hitSlop={8}>
        <ThemedText style={styles.emoji}>{habit.emoji}</ThemedText>
        <View style={styles.textColumn}>
          <ThemedText type="default" style={doneToday && styles.strikethrough}>
            {habit.name}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {streak > 0 ? `🔥 ${streak} day${streak === 1 ? '' : 's'} streak` : 'No streak yet'}
          </ThemedText>
        </View>
      </Pressable>

      {habit.kind === 'check' ? (
        <Pressable onPress={handleLog} hitSlop={8}>
          <View style={[styles.checkbox, doneToday && styles.checkboxChecked]}>
            {doneToday && <ThemedText style={styles.checkmark}>✓</ThemedText>}
          </View>
        </Pressable>
      ) : (
        <Pressable onPress={handleLog} hitSlop={8} disabled={doneToday} style={styles.volumeButton}>
          <ThemedText type="smallBold" themeColor={doneToday ? undefined : 'text'} style={doneToday && styles.doneLabel}>
            {countToday}/{habit.targetCount}
          </ThemedText>
          <ThemedText style={styles.volumePlus} themeColor={doneToday ? undefined : 'text'}>
            {doneToday ? '✓' : '+'}
          </ThemedText>
        </Pressable>
      )}

      {onRemove && (
        <Pressable onPress={onRemove} hitSlop={8} style={styles.removeButton}>
          <ThemedText themeColor="textSecondary">✕</ThemedText>
        </Pressable>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    gap: Spacing.two,
  },
  pressableArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#3c87f7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#3c87f7',
  },
  checkmark: {
    color: '#ffffff',
    fontWeight: '700',
  },
  emoji: {
    fontSize: 24,
  },
  textColumn: {
    flex: 1,
    gap: Spacing.half,
  },
  strikethrough: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  volumeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    borderRadius: Spacing.two,
    borderWidth: 2,
    borderColor: '#3c87f7',
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
  },
  volumePlus: {
    fontSize: 18,
    fontWeight: '700',
  },
  doneLabel: {
    color: '#3c87f7',
  },
  removeButton: {
    padding: Spacing.two,
  },
});
