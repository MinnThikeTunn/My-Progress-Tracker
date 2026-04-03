import { useEffect, useRef } from 'react';
import { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing } from 'react-native-reanimated';
import { ANIMATION_DURATION, SPRING_CONFIGS, shouldReduceMotion } from '@/utils/animations';

interface AnimatedEntryResult {
  animatedStyles: ReturnType<typeof useAnimatedStyle>[];
}

export function useAnimatedEntry(
  count: number,
  staggerMs: number = 50,
  direction: 'up' | 'down' | 'left' | 'right' = 'up',
): AnimatedEntryResult {
  const offsets = useRef(
    Array.from({ length: count }, () => useSharedValue(0)),
  ).current;
  const opacities = useRef(
    Array.from({ length: count }, () => useSharedValue(0)),
  ).current;

  useEffect(() => {
    offsets.forEach((offset, i) => {
      const delay = i * staggerMs;
      if (shouldReduceMotion()) {
        offset.value = 0;
        opacities[i].value = 1;
        return;
      }
      offset.value = withDelay(
        delay,
        withTiming(0, {
          duration: ANIMATION_DURATION.MEDIUM,
          easing: Easing.out(Easing.cubic),
        }),
      );
      opacities[i].value = withDelay(
        delay,
        withTiming(1, {
          duration: ANIMATION_DURATION.SHORT,
          easing: Easing.out(Easing.cubic),
        }),
      );
    });
  }, [count, staggerMs]);

  const getDirectionOffset = (offset: number) => {
    switch (direction) {
      case 'up':
        return { translateY: offset };
      case 'down':
        return { translateY: -offset };
      case 'left':
        return { translateX: offset };
      case 'right':
        return { translateX: -offset };
    }
  };

  const animatedStyles = offsets.map((offset, i) =>
    useAnimatedStyle(() => ({
      ...getDirectionOffset(30),
      opacity: opacities[i].value,
    })),
  );

  return { animatedStyles };
}
