import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useHabits } from '@/contexts/habits-context';
import { type HabitKind } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';

const EMOJI_OPTIONS = ['✅', '💧', '📖', '🏃', '🧘', '🥗', '😴', '🎯'];

export default function HabitFormScreen() {
  const { habits, addHabit, updateHabit } = useHabits();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const theme = useTheme();

  const existing = habits.find((h) => h.id === id);
  const [name, setName] = useState(existing?.name ?? '');
  const [emoji, setEmoji] = useState(existing?.emoji ?? EMOJI_OPTIONS[0]);
  const [kind, setKind] = useState<HabitKind>(existing?.kind ?? 'check');
  const [targetCount, setTargetCount] = useState(String(existing?.targetCount ?? 3));
  const [unit, setUnit] = useState(existing?.unit ?? '');

  const handleSave = () => {
    if (!name.trim()) return;
    const input = {
      name,
      emoji,
      kind,
      targetCount: kind === 'volume' ? Math.max(1, parseInt(targetCount, 10) || 1) : 1,
      unit: kind === 'volume' ? unit.trim() || undefined : undefined,
    };
    if (existing) {
      updateHabit(existing.id, input);
    } else {
      addHabit(input);
    }
    router.back();
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <ThemedText type="title" style={styles.title}>
            {existing ? 'Edit habit' : 'New habit'}
          </ThemedText>

          <ThemedText type="smallBold">Name</ThemedText>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Meditate"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
            returnKeyType="done"
          />

          <ThemedText type="smallBold" style={styles.sectionLabel}>
            Emoji
          </ThemedText>
          <ThemedView style={styles.emojiRow}>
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
          </ThemedView>

          <ThemedText type="smallBold" style={styles.sectionLabel}>
            Type
          </ThemedText>
          <ThemedView style={styles.kindRow}>
            <Pressable
              style={[
                styles.kindOption,
                { backgroundColor: theme.backgroundElement },
                kind === 'check' && styles.kindOptionSelected,
              ]}
              onPress={() => setKind('check')}>
              <ThemedText type="smallBold">Once a day</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Check it off once
              </ThemedText>
            </Pressable>
            <Pressable
              style={[
                styles.kindOption,
                { backgroundColor: theme.backgroundElement },
                kind === 'volume' && styles.kindOptionSelected,
              ]}
              onPress={() => setKind('volume')}>
              <ThemedText type="smallBold">Multiple times</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Log it N times a day
              </ThemedText>
            </Pressable>
          </ThemedView>

          {kind === 'volume' && (
            <>
              <ThemedText type="smallBold" style={styles.sectionLabel}>
                Target per day
              </ThemedText>
              <TextInput
                value={targetCount}
                onChangeText={setTargetCount}
                keyboardType="number-pad"
                placeholder="4"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
              />

              <ThemedText type="smallBold" style={styles.sectionLabel}>
                Unit (optional)
              </ThemedText>
              <TextInput
                value={unit}
                onChangeText={setUnit}
                placeholder="e.g. glasses"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
              />
            </>
          )}

          <Pressable onPress={handleSave} disabled={!name.trim()} style={[styles.saveButton, !name.trim() && styles.saveButtonDisabled]}>
            <ThemedText style={styles.saveButtonText}>{existing ? 'Save changes' : 'Add habit'}</ThemedText>
          </Pressable>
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
  },
  scroll: {
    padding: Spacing.four,
    gap: Spacing.two,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    paddingBottom: Spacing.two,
  },
  sectionLabel: {
    paddingTop: Spacing.three,
  },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
  emojiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  emojiOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiOptionSelected: {
    borderWidth: 2,
    borderColor: '#3c87f7',
  },
  emojiText: {
    fontSize: 20,
  },
  kindRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  kindOption: {
    flex: 1,
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.half,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  kindOptionSelected: {
    borderColor: '#3c87f7',
  },
  saveButton: {
    backgroundColor: '#3c87f7',
    borderRadius: Spacing.two,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    marginTop: Spacing.four,
  },
  saveButtonDisabled: {
    opacity: 0.4,
  },
  saveButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
});
