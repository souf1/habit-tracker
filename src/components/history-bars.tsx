import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type HistoryBarsProps = {
  history: { key: string; done: boolean; count: number }[];
  targetCount: number;
};

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function HistoryBars({ history, targetCount }: HistoryBarsProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {history.map((day) => {
        const ratio = Math.min(1, day.count / targetCount);
        const weekday = new Date(`${day.key}T00:00:00`).getDay();
        return (
          <View key={day.key} style={styles.column}>
            <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
              <View
                style={[
                  styles.fill,
                  {
                    height: `${Math.max(ratio * 100, day.count > 0 ? 12 : 0)}%`,
                    backgroundColor: day.done ? '#3c87f7' : theme.backgroundSelected,
                  },
                ]}
              />
            </View>
            <ThemedText type="small" themeColor="textSecondary" style={styles.label}>
              {WEEKDAY_LABELS[weekday]}
            </ThemedText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
    height: 120,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.one,
  },
  track: {
    width: '100%',
    height: 90,
    borderRadius: Spacing.one,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    borderRadius: Spacing.one,
  },
  label: {
    fontSize: 11,
  },
});
