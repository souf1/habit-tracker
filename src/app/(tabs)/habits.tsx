import { useRouter } from 'expo-router';
import { Pressable, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HabitRow } from '@/components/habit-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useHabits } from '@/contexts/habits-context';

export default function HabitsScreen() {
  const { habits, removeHabit, logToday } = useHabits();
  const router = useRouter();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedView style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            Habits
          </ThemedText>
          <Pressable onPress={() => router.push('/settings')} hitSlop={8}>
            <ThemedText style={styles.gear}>⚙️</ThemedText>
          </Pressable>
        </ThemedView>

        <Pressable style={styles.addButton} onPress={() => router.push('/habit-form')}>
          <ThemedText style={styles.addButtonText}>+ New habit</ThemedText>
        </Pressable>

        <FlatList
          data={habits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <ThemedText themeColor="textSecondary" style={styles.emptyText}>
              No habits yet — add your first one above.
            </ThemedText>
          }
          renderItem={({ item }) => (
            <HabitRow
              habit={item}
              onLog={() => logToday(item.id)}
              onPress={() => router.push(`/habit/${item.id}`)}
              onRemove={() => removeHabit(item.id)}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
  },
  gear: {
    fontSize: 22,
  },
  addButton: {
    backgroundColor: '#3c87f7',
    borderRadius: Spacing.two,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  list: {
    gap: Spacing.two,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  emptyText: {
    paddingVertical: Spacing.four,
    textAlign: 'center',
  },
});
