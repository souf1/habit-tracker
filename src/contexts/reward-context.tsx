import * as Haptics from 'expo-haptics';
import { useAudioPlayer } from 'expo-audio';
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';

export type RewardKind = 'tap' | 'complete';

type RewardContextValue = {
  celebrate: (kind: RewardKind) => void;
};

const RewardContext = createContext<RewardContextValue | null>(null);

export function useReward() {
  const ctx = useContext(RewardContext);
  if (!ctx) throw new Error('useReward must be used within a RewardProvider');
  return ctx;
}

const COMPLETE_EMOJIS = ['🎉', '✨', '🔥', '⭐️', '💪'];

export function RewardProvider({ children }: { children: ReactNode }) {
  const player = useAudioPlayer(require('@/assets/sounds/chime.wav'));
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const [emoji, setEmoji] = useState(COMPLETE_EMOJIS[0]);
  const emojiIndex = useRef(0);

  const playChime = useCallback(() => {
    player.seekTo(0).finally(() => player.play());
  }, [player]);

  const celebrate = useCallback(
    (kind: RewardKind) => {
      // Reanimated shared values are intentionally mutated via `.value` — this is the
      // documented API, not accidental hook-argument mutation.
      /* eslint-disable react-hooks/immutability */
      if (kind === 'tap') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        scale.value = withSequence(withTiming(1, { duration: 90 }), withTiming(0, { duration: 160 }));
        opacity.value = withSequence(withTiming(0.5, { duration: 90 }), withTiming(0, { duration: 160 }));
        return;
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playChime();
      emojiIndex.current = (emojiIndex.current + 1) % COMPLETE_EMOJIS.length;
      setEmoji(COMPLETE_EMOJIS[emojiIndex.current]);
      scale.value = 0;
      opacity.value = 1;
      scale.value = withSequence(
        withTiming(1.3, { duration: 220, easing: Easing.out(Easing.back(1.8)) }),
        withTiming(1, { duration: 120 }),
      );
      opacity.value = withSequence(withTiming(1, { duration: 260 }), withTiming(0, { duration: 500 }));
      /* eslint-enable react-hooks/immutability */
    },
    [opacity, playChime, scale],
  );

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <RewardContext.Provider value={{ celebrate }}>
      {children}
      <Animated.View pointerEvents="none" style={[styles.overlay, style]}>
        <ThemedText style={styles.emoji}>{emoji}</ThemedText>
      </Animated.View>
    </RewardContext.Provider>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 96,
  },
});
