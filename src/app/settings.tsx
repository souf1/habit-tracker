import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useReminders } from '@/hooks/use-reminders';
import { useTheme } from '@/hooks/use-theme';

const TIME_OPTIONS = [
  { label: '8:00 AM', hour: 8, minute: 0 },
  { label: '12:00 PM', hour: 12, minute: 0 },
  { label: '6:00 PM', hour: 18, minute: 0 },
  { label: '8:00 PM', hour: 20, minute: 0 },
  { label: '9:30 PM', hour: 21, minute: 30 },
];

export default function SettingsScreen() {
  const { settings, setEnabled, setTime } = useReminders();
  const theme = useTheme();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
        <ThemedText type="title" style={styles.title}>
          Settings
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.card}>
          <View style={styles.toggleRow}>
            <View style={styles.toggleText}>
              <ThemedText type="smallBold">Daily reminder</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                A once-a-day nudge to check in on your habits.
              </ThemedText>
            </View>
            <Switch value={settings.enabled} onValueChange={(value) => void setEnabled(value)} />
          </View>

          {settings.enabled && (
            <>
              <ThemedText type="smallBold" style={styles.sectionLabel}>
                Time
              </ThemedText>
              <View style={styles.timeRow}>
                {TIME_OPTIONS.map((option) => {
                  const selected = settings.hour === option.hour && settings.minute === option.minute;
                  return (
                    <Pressable
                      key={option.label}
                      onPress={() => setTime(option.hour, option.minute)}
                      style={[
                        styles.timeOption,
                        { backgroundColor: theme.backgroundSelected },
                        selected && styles.timeOptionSelected,
                      ]}>
                      <ThemedText type="small">{option.label}</ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}
        </ThemedView>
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
  title: {
    fontSize: 28,
    lineHeight: 34,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
  },
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  toggleText: {
    flex: 1,
    gap: Spacing.half,
  },
  sectionLabel: {
    paddingTop: Spacing.one,
  },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  timeOption: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  timeOptionSelected: {
    borderWidth: 2,
    borderColor: '#3c87f7',
  },
});
