import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type DayGridProps = {
  days: { key: string; done: boolean; isToday: boolean; isFuture: boolean }[];
};

export function DayGrid({ days }: DayGridProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {days.map((day, index) => (
        <View
          key={day.key}
          style={[
            styles.box,
            { backgroundColor: day.done ? '#3c87f7' : theme.backgroundElement },
            day.isToday && !day.done && { borderWidth: 2, borderColor: '#3c87f7' },
            day.isFuture && { opacity: 0.4 },
          ]}>
          <ThemedText type="smallBold" themeColor={day.done ? undefined : 'textSecondary'} style={day.done && styles.doneLabel}>
            {day.done ? '✓' : index + 1}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  box: {
    width: 40,
    height: 40,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneLabel: {
    color: '#ffffff',
  },
});
