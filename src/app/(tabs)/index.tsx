import { useRouter } from 'expo-router';
import { FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HabitRow } from '@/components/habit-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useHabits } from '@/contexts/habits-context';
import { isDoneOn, todayKey } from '@/hooks/use-habits';

export default function TodayScreen() {
  const { habits, loading, logToday } = useHabits();
  const router = useRouter();
  const doneCount = habits.filter((h) => isDoneOn(h, todayKey())).length;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedView style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            Today
          </ThemedText>
          {!loading && habits.length > 0 && (
            <ThemedText type="small" themeColor="textSecondary">
              {doneCount} of {habits.length} habits done
            </ThemedText>
          )}
        </ThemedView>

        {!loading && habits.length === 0 && (
          <ThemedView style={styles.emptyState}>
            <ThemedText themeColor="textSecondary">No habits yet — add one in the Habits tab.</ThemedText>
          </ThemedView>
        )}

        <FlatList
          data={habits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <HabitRow
              habit={item}
              onLog={() => logToday(item.id)}
              onPress={() => router.push(`/habit/${item.id}`)}
            />
          )}
        />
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
  header: {
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
    gap: Spacing.one,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
  },
  emptyState: {
    paddingVertical: Spacing.five,
    alignItems: 'center',
  },
  list: {
    gap: Spacing.two,
    paddingBottom: BottomTabInset + Spacing.three,
  },
});
