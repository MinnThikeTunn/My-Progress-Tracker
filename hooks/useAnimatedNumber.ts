import { useEffect } from 'react';
import { useSharedValue, useAnimatedStyle, withTiming, Easing, SharedValue } from 'react-native-reanimated';
import { ANIMATION_DURATION, shouldReduceMotion } from '@/utils/animations';

export function useAnimatedNumber(
  value: number,
  duration: number = ANIMATION_DURATION.MEDIUM,
): { animatedValue: SharedValue<number>; animatedStyle: any } {
  const animatedValue = useSharedValue(0);

  useEffect(() => {
    if (shouldReduceMotion()) {
      animatedValue.value = value;
      return;
    }
    animatedValue.value = withTiming(value, {
      duration,
      easing: Easing.out(Easing.exp),
    });
  }, [value, duration]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: animatedValue.value === 0 && value === 0 ? 0 : 1,
  }));

  return { animatedValue, animatedStyle };
}
