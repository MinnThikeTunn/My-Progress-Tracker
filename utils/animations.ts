import { Easing, withTiming, withSpring, withRepeat, withSequence, cancelAnimation, SharedValue } from 'react-native-reanimated';
import { AccessibilityInfo } from 'react-native';

export const ANIMATION_DURATION = {
  MICRO: 200,
  SHORT: 300,
  MEDIUM: 500,
  LONG: 700,
  XLONG: 1000,
};

export const SPRING_CONFIGS = {
  bouncy: { damping: 12, stiffness: 150 },
  snappy: { damping: 15, stiffness: 200 },
  gentle: { damping: 20, stiffness: 100 },
  organic: { damping: 10, stiffness: 80 },
};

export const EASING_CURVES = {
  standard: Easing.bezier(0.2, 0, 0, 1),
  decelerate: Easing.bezier(0, 0, 0.2, 1),
  accelerate: Easing.bezier(0.4, 0, 1, 1),
  sharp: Easing.bezier(0.4, 0, 0.2, 1),
};

let reduceMotionEnabled = false;
AccessibilityInfo.isReduceMotionEnabled()?.then((val) => {
  reduceMotionEnabled = val ?? false;
});
AccessibilityInfo.addEventListener('reduceMotionChanged', (val) => {
  reduceMotionEnabled = val ?? false;
});

export function shouldReduceMotion(): boolean {
  return reduceMotionEnabled;
}

export function withMotion<T>(
  animationFn: () => T,
  fallbackValue: T,
): T {
  if (shouldReduceMotion()) {
    return fallbackValue;
  }
  return animationFn();
}

export function timingMotion(
  sharedValue: SharedValue<number>,
  toValue: number,
  duration: number = ANIMATION_DURATION.MEDIUM,
  easing: any = EASING_CURVES.standard,
): void {
  if (shouldReduceMotion()) {
    sharedValue.value = toValue;
    return;
  }
  sharedValue.value = withTiming(toValue, { duration, easing });
}

export function springMotion(
  sharedValue: SharedValue<number>,
  toValue: number,
  config: any = SPRING_CONFIGS.gentle,
): void {
  if (shouldReduceMotion()) {
    sharedValue.value = toValue;
    return;
  }
  sharedValue.value = withSpring(toValue, config);
}

export function repeatMotion(
  sharedValue: SharedValue<number>,
  animateTo: number,
  duration: number = ANIMATION_DURATION.XLONG,
  easing: any = Easing.sin,
  reverse = true,
): void {
  if (shouldReduceMotion()) {
    sharedValue.value = 1;
    return;
  }
  sharedValue.value = withRepeat(
    withTiming(animateTo, { duration, easing }),
    -1,
    reverse,
  );
}

export function cancelMotion(sharedValue: SharedValue<number>): void {
  cancelAnimation(sharedValue);
}
