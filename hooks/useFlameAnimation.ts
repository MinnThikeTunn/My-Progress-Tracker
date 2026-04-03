import { useEffect, useRef } from 'react';
import { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated';
import { ANIMATION_DURATION, shouldReduceMotion } from '@/utils/animations';

export function useFlameAnimation(): {
  scale: any;
  opacity: any;
  glowOpacity: any;
} {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const glowOpacity = useSharedValue(0.3);

  useEffect(() => {
    if (shouldReduceMotion()) {
      scale.value = 1;
      opacity.value = 1;
      glowOpacity.value = 0.3;
      return;
    }

    scale.value = withRepeat(
      withTiming(1.05, {
        duration: 800,
        easing: Easing.sin,
      }),
      -1,
      true,
    );

    opacity.value = withRepeat(
      withTiming(0.85, {
        duration: 800,
        easing: Easing.sin,
      }),
      -1,
      true,
    );

    glowOpacity.value = withRepeat(
      withTiming(0.6, {
        duration: 800,
        easing: Easing.sin,
      }),
      -1,
      true,
    );
  }, []);

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const opacityStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  return { scale: scaleStyle, opacity: opacityStyle, glowOpacity: glowStyle };
}
