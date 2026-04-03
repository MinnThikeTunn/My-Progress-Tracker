import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, ScrollView, View, Text, Pressable, Dimensions, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Orbit, 
  Sparkles, 
  Bolt, 
  Smile, 
  Droplet, 
  AlertCircle, 
  TrendingUp, 
  ChevronDown
} from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  withRepeat,
  withSequence,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import Svg, { Rect, Defs, LinearGradient as SvgLinearGradient, Stop, Circle } from 'react-native-svg';

import Colors from '@/constants/Colors';
import { useThemeStore } from '@/hooks/useThemeStore';
import { ANIMATION_DURATION, shouldReduceMotion, EASING_CURVES } from '@/utils/animations';

const { width } = Dimensions.get('window');

const LINE_DRAW_DURATION = 800;
const ENTRY_STAGGER = 150;
const CARD_CONTENT_DELAY = 100;
const BAR_STAGGER = 50;
const BOUNCE_LOOP_DURATION = 2000;

const AnimatedTimelineDot = ({ 
  isToday, 
  delay, 
  colors 
}: { 
  isToday: boolean, 
  delay: number, 
  colors: any 
}) => {
  const scale = useSharedValue(shouldReduceMotion() ? 1 : 0);
  const opacity = useSharedValue(shouldReduceMotion() ? 1 : 0);
  const glowOpacity = useSharedValue(0);

  useEffect(() => {
    if (shouldReduceMotion()) {
      scale.value = 1;
      opacity.value = 1;
      if (isToday) glowOpacity.value = 0.6;
      return;
    }
    scale.value = withDelay(
      delay,
      withSpring(1, { damping: 12, stiffness: 200 })
    );
    opacity.value = withDelay(delay, withTiming(1, { duration: ANIMATION_DURATION.MICRO }));
    if (isToday) {
      glowOpacity.value = withDelay(delay + 400, withRepeat(
        withSequence(
          withTiming(0.3, { duration: 800 }),
          withTiming(0.8, { duration: 800 }),
        ),
        -1,
        true
      ));
    }
  }, [delay, isToday]);

  const dotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[
      styles.timelineDot, 
      { 
        backgroundColor: isToday ? colors.primary : colors.primary + '66',
        borderColor: colors.background,
      },
      isToday && styles.todayDot,
      dotStyle,
    ]}>
      {isToday && (
        <Animated.View style={[
          styles.todayGlow,
          { backgroundColor: colors.primary },
        ]}>
          <Animated.View style={{ opacity: glowOpacity, ...StyleSheet.absoluteFillObject, borderRadius: 999 }} />
        </Animated.View>
      )}
    </Animated.View>
  );
};

const AnimatedEntry = ({ 
  children, 
  index 
}: { 
  children: React.ReactNode, 
  index: number 
}) => {
  const translateX = useSharedValue(shouldReduceMotion() ? 0 : -30);
  const opacity = useSharedValue(shouldReduceMotion() ? 1 : 0);

  useEffect(() => {
    if (shouldReduceMotion()) {
      translateX.value = 0;
      opacity.value = 1;
      return;
    }
    const delay = index * ENTRY_STAGGER;
    translateX.value = withDelay(
      delay,
      withSpring(0, { damping: 16, stiffness: 150 })
    );
    opacity.value = withDelay(delay, withTiming(1, { duration: ANIMATION_DURATION.SHORT }));
  }, [index]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.entryContainer, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

const AnimatedCard = ({ 
  children, 
  index,
  style 
}: { 
  children: React.ReactNode, 
  index: number,
  style?: any 
}) => {
  const scale = useSharedValue(shouldReduceMotion() ? 1 : 0.95);
  const opacity = useSharedValue(shouldReduceMotion() ? 1 : 0);
  const contentOpacity = useSharedValue(shouldReduceMotion() ? 1 : 0);

  useEffect(() => {
    if (shouldReduceMotion()) {
      scale.value = 1;
      opacity.value = 1;
      contentOpacity.value = 1;
      return;
    }
    const delay = index * ENTRY_STAGGER;
    scale.value = withDelay(
      delay,
      withSpring(1, { damping: 18, stiffness: 180 })
    );
    opacity.value = withDelay(delay, withTiming(1, { duration: ANIMATION_DURATION.SHORT }));
    contentOpacity.value = withDelay(
      delay + CARD_CONTENT_DELAY,
      withTiming(1, { duration: ANIMATION_DURATION.MICRO })
    );
  }, [index]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  return (
    <Animated.View style={[styles.cardWrapper, cardStyle, style]}>
      <Animated.View style={contentStyle}>
        {children}
      </Animated.View>
    </Animated.View>
  );
};

const AnimatedBar = ({ 
  height, 
  index, 
  isActive, 
  colors 
}: { 
  height: number, 
  index: number, 
  isActive: boolean,
  colors: any 
}) => {
  const barHeight = useSharedValue(shouldReduceMotion() ? height : 0);
  const opacity = useSharedValue(shouldReduceMotion() ? 1 : 0);

  useEffect(() => {
    if (shouldReduceMotion()) {
      barHeight.value = height;
      opacity.value = 1;
      return;
    }
    const delay = index * BAR_STAGGER;
    barHeight.value = withDelay(
      delay,
      withTiming(height, { duration: ANIMATION_DURATION.MEDIUM, easing: EASING_CURVES.decelerate })
    );
    opacity.value = withDelay(delay, withTiming(1, { duration: ANIMATION_DURATION.SHORT }));
  }, [height, index]);

  const animatedStyle = useAnimatedStyle(() => ({
    height: barHeight.value,
    opacity: opacity.value,
  }));

  return (
    <Animated.View 
      style={[
        styles.bar, 
        animatedStyle,
        { 
          backgroundColor: isActive ? colors.primary : colors.primary + '33' 
        },
        isActive && styles.activeBar,
      ]} 
    />
  );
};

const Metric = ({ icon: Icon, label, value, color }: { icon: any, label: string, value: string, color: string }) => {
  return (
    <View style={styles.metric}>
      <Icon size={16} color={color} fill={color} />
      <Text style={[styles.metricText, { color }]}>{label}: {value}</Text>
    </View>
  );
};

export default function HistoryScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme ?? 'dark'];
  const reduceMotion = shouldReduceMotion();

  const lineProgress = useSharedValue(reduceMotion ? 1 : 0);
  const bounceY = useSharedValue(0);
  const chevronRotation = useSharedValue(0);
  const [isPressing, setIsPressing] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;
    lineProgress.value = withTiming(1, {
      duration: LINE_DRAW_DURATION,
      easing: EASING_CURVES.decelerate,
    });
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    bounceY.value = withRepeat(
      withSequence(
        withTiming(-4, { duration: BOUNCE_LOOP_DURATION / 4, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: BOUNCE_LOOP_DURATION / 4, easing: Easing.in(Easing.quad) }),
      ),
      -1
    );
  }, []);

  const lineAnimatedStyle = useAnimatedStyle(() => ({
    height: `${lineProgress.value * 100}%` as any,
  }));

  const bounceAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bounceY.value }],
  }));

  const chevronAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronRotation.value}deg` }],
  }));

  const handlePressIn = () => {
    setIsPressing(true);
    if (!reduceMotion) {
      chevronRotation.value = withTiming(180, { duration: ANIMATION_DURATION.MICRO });
    }
  };

  const handlePressOut = () => {
    setIsPressing(false);
    if (!reduceMotion) {
      chevronRotation.value = withTiming(0, { duration: ANIMATION_DURATION.MICRO });
    }
  };

  const barHeights = [40, 60, 90, 50, 45, 75, 100];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Atmosphere Glows */}
      <View style={[styles.glowPrimary, { backgroundColor: colors.primary + '0D' }]} />
      <View style={[styles.glowSecondary, { backgroundColor: colors.secondary + '0D' }]} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Orbit size={24} color={colors.primary} />
          <Text style={[styles.logoText, { color: colors.primary }]}>MOMENTUM MIRROR</Text>
        </View>
        <View style={[styles.scoreBadge, { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.outlineVariant + '26' }]}>
          <Text style={[styles.scoreBadgeText, { color: colors.onSurface }]}>SCORE: 84</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroSection}>
          <Text style={[styles.title, { color: colors.onSurface }]}>History</Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
            Your excavation of progress through time.
          </Text>
        </View>

        <View style={styles.timelineWrapper}>
          {/* Vertical Line Gradient */}
          <View style={styles.verticalLineContainer}>
            <Animated.View style={[{ width: 2, overflow: 'hidden' }, lineAnimatedStyle]}>
              <Svg width="2" height="100%">
                <Defs>
                  <SvgLinearGradient id="lineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <Stop offset="0%" stopColor="transparent" />
                    <Stop offset="15%" stopColor={colors.primary} />
                    <Stop offset="85%" stopColor={colors.primary} />
                    <Stop offset="100%" stopColor="transparent" />
                  </SvgLinearGradient>
                </Defs>
                <Rect width="2" height="100%" fill="url(#lineGrad)" />
              </Svg>
            </Animated.View>
          </View>

          {/* Today Entry */}
          <AnimatedEntry index={0}>
            <AnimatedTimelineDot isToday delay={0} colors={colors} />
            <View style={styles.entryContent}>
              <Text style={[
                styles.entryDate, 
                { color: colors.primary }
              ]}>
                TODAY • OCT 24
              </Text>
              <AnimatedCard index={0}>
                <View style={[styles.card, { backgroundColor: colors.surfaceContainerLow }]}>
                  <View style={[styles.cardOverlay, { backgroundColor: colors.primary + '0D' }]} />
                  <Text style={[styles.cardText, { color: colors.onSurface }]}>
                    Focused coding through early today. Momentum is building in the quiet hours...
                  </Text>
                  <View style={styles.cardFooter}>
                    <View style={[styles.chip, { backgroundColor: colors.primary + '33' }]}>
                      <Text style={[styles.chipText, { color: colors.primary }]}>ONGOING</Text>
                    </View>
                    <Sparkles size={18} color={colors.primary + '66'} />
                  </View>
                </View>
              </AnimatedCard>
            </View>
          </AnimatedEntry>

          {/* Yesterday Entry */}
          <AnimatedEntry index={1}>
            <AnimatedTimelineDot isToday={false} delay={ENTRY_STAGGER} colors={colors} />
            <View style={styles.entryContent}>
              <Text style={[styles.entryDate, { color: colors.onSurfaceVariant }]}>
                YESTERDAY • OCT 23
              </Text>
              <AnimatedCard index={1}>
                <View style={[styles.card, { backgroundColor: colors.surfaceContainerLow, borderWidth: 1, borderColor: colors.outlineVariant + '1A' }]}>
                  <Text style={[styles.cardText, { color: colors.onSurface }]}>
                    Finalized the Momentum Engine. The results are clearer than expected.
                  </Text>
                  <View style={styles.imageGridSingle}>
                    <Image 
                      source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAyqTppkPd8mVZnWI5BEqVwVGiVO4ac1yZtSP_wXjLAXF_M4GPC_awQPHJqhk8aSalrYDYCgYpShC3WH69aV50tVsHhr1ZXwKt98xzLpIiuvITnnb7OjG-mwjNhTEWAFQXtSgIfet0OTnVyE_Wq9-vIOIFgCNHB1wRMVPMVN1XlDBcon8vfVvqFRhvP-YzB8WymwoXHhGXy2EZpaR_CIphWhTW_-MhtKXq81xkvX6_hpLApTs5Nuu5fItMmStQ_YwK6RyI8Dhlt9WU' }} 
                      style={styles.cardImage}
                    />
                  </View>
                  <View style={[styles.metricsRow, { borderTopColor: colors.outlineVariant + '1A' }]}>
                    <Metric icon={Bolt} label="EFFORT" value="92" color={colors.secondary} />
                    <Metric icon={Smile} label="FOCUS" value="HIGH" color={colors.tertiary} />
                  </View>
                </View>
              </AnimatedCard>
            </View>
          </AnimatedEntry>

          {/* Oct 22 Entry */}
          <AnimatedEntry index={2}>
            <AnimatedTimelineDot isToday={false} delay={ENTRY_STAGGER * 2} colors={colors} />
            <View style={styles.entryContent}>
              <Text style={[styles.entryDate, { color: colors.onSurfaceVariant }]}>
                OCT 22
              </Text>
              <AnimatedCard index={2}>
                <View style={[styles.card, { backgroundColor: colors.surfaceContainerLow, borderWidth: 1, borderColor: colors.outlineVariant + '1A' }]}>
                  <Text style={[styles.cardTextItalic, { color: colors.onSurfaceVariant }]}>
                    "A day of recalibration. Stepped back to look at the soil before digging further. Clarity emerged from the stillness."
                  </Text>
                  <View style={styles.imageGridDouble}>
                    <Image 
                      source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBgapzvC1TkfyoDVTvQpL8qCci2otdxGA38dYOVQ2SbLlTWratUnYvz8FMCxtKYufvyaxIGeF3CGmVT04tZjR-9mOTEKN6I4YMPCchSzRnAYPufi8lGUoaWbUMephOcBtE4EahFSyj5gb6Mbq_sqCiOUhgm2Zo0cBca2_Z0q1xRonbkv5giZFdhK8tgg3OfV9LTW2s_-uRTgC6f20BlNp9D5pd1uk-kMmuFQHJERWmIhAPGMiysl7SuAmz8MNz8WSumxd6fUY9A' }} 
                      style={[styles.cardImageHalf, { opacity: 0.6 }]}
                    />
                    <Image 
                      source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDHN_8Kf3sqD6o-XrOxDU2FxW0rDeVDTVOU82id3RzHRPad04T00hGpZxYEWFqVMbvJvIBStFh4Oe6WkUcI78BDr0uJHux5_PGcx6kj2QEY8pOVNfGD5QMtzkV-lJ69mhXnUPLKMH5t8rMBgn7AyfTWsX7v2ZgRCN65xLWsdft05F8Mm6M_mVi0-zSwfcsrjndeGUV4D48g6QBBSlu2ZzzEYfU3xqNq8-0luMkJXzQ31HQ78d6D0D8a_9ZZMFb39PlzFfmw_ktSgZA' }} 
                      style={[styles.cardImageHalf, { opacity: 0.6 }]}
                    />
                  </View>
                  <View style={styles.metricsRowNoBorder}>
                    <Metric icon={Droplet} label="FLOW" value="BALANCED" color={colors.secondary} />
                    <Metric icon={AlertCircle} label="SCORE" value="68" color={colors.error || '#ffb4ab'} />
                  </View>
                </View>
              </AnimatedCard>
            </View>
          </AnimatedEntry>

          {/* Weekly Summary */}
          <AnimatedEntry index={3}>
            <AnimatedTimelineDot isToday={false} delay={ENTRY_STAGGER * 3} colors={colors} />
            <View style={styles.entryContent}>
              <Text style={[styles.entryDate, { color: colors.onSurfaceVariant }]}>
                OCT 15 - OCT 21
              </Text>
              <AnimatedCard index={3}>
                <View style={[styles.summaryCard, { backgroundColor: colors.surfaceContainerHigh }]}>
                  <View style={styles.summaryHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.summaryTitle, { color: colors.primary }]}>Weekly Excavation Summary</Text>
                      <Text style={[styles.summarySubtitle, { color: colors.onSurfaceVariant }]}>
                        Total Momentum: 582 points. Peak clarity reached on Wednesday.
                      </Text>
                    </View>
                    <TrendingUp size={48} color={colors.onSurface} style={styles.summaryIcon} />
                  </View>
                  
                  <View style={styles.barChart}>
                    {barHeights.map((h, i) => (
                      <AnimatedBar 
                        key={i} 
                        height={h} 
                        index={i} 
                        isActive={i === 6}
                        colors={colors}
                      />
                    ))}
                  </View>
                  
                  <Pressable style={[styles.summaryButton, { backgroundColor: colors.surfaceContainerHighest }]}>
                    <Text style={[styles.summaryButtonText, { color: colors.primary }]}>VIEW DETAILED ANALYTICS</Text>
                  </Pressable>
                </View>
              </AnimatedCard>
            </View>
          </AnimatedEntry>

          {/* Load More */}
          <Animated.View style={[styles.loadMore, bounceAnimatedStyle]}>
            <Pressable 
              style={styles.loadMorePressable}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
            >
              <Text style={[styles.loadMoreText, { color: colors.onSurfaceVariant }]}>UNEARTH OLDER LOGS</Text>
              <Animated.View style={chevronAnimatedStyle}>
                <ChevronDown size={18} color={colors.onSurfaceVariant} />
              </Animated.View>
            </Pressable>
          </Animated.View>
        </View>

        {/* Space for bottom nav */}
        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoText: {
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: -0.5,
  },
  scoreBadge: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  scoreBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  glowPrimary: {
    position: 'absolute',
    top: 50,
    right: -100,
    width: 400,
    height: 400,
    borderRadius: 200,
    zIndex: -1,
  },
  glowSecondary: {
    position: 'absolute',
    bottom: 200,
    left: -100,
    width: 350,
    height: 350,
    borderRadius: 175,
    zIndex: -1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  heroSection: {
    marginBottom: 48,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    letterSpacing: -2,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: 0.5,
  },
  timelineWrapper: {
    position: 'relative',
    paddingLeft: 32,
  },
  verticalLineContainer: {
    position: 'absolute',
    left: 4,
    top: 10,
    bottom: 80,
    width: 2,
  },
  entryContainer: {
    position: 'relative',
    marginBottom: 48,
  },
  timelineDot: {
    position: 'absolute',
    left: -32,
    top: 6,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    zIndex: 10,
  },
  todayDot: {
    width: 16,
    height: 16,
    left: -34,
    top: 4,
    borderRadius: 8,
    shadowColor: '#4edea3',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  },
  todayGlow: {
    position: 'absolute',
    top: -6,
    left: -6,
    right: -6,
    bottom: -6,
    borderRadius: 999,
  },
  entryContent: {
    gap: 16,
    width: width - 24 - 24 - 32 - 16,
  },
  entryDate: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },
  cardWrapper: {
    width: '100%',
  },
  card: {
    borderRadius: 24,
    padding: 24,
    overflow: 'hidden',
    width: '100%',
  },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  cardText: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
    zIndex: 1,
  },
  cardTextItalic: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
    fontStyle: 'italic',
    marginBottom: 16,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    zIndex: 1,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  imageGridSingle: {
    marginTop: 16,
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
  },
  imageGridDouble: {
    flexDirection: 'row',
    gap: 8,
    height: 100,
    marginBottom: 16,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cardImageHalf: {
    flex: 1,
    height: '100%',
    borderRadius: 8,
    resizeMode: 'cover',
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  metricsRowNoBorder: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 8,
  },
  metric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metricText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: -0.5,
  },
  summaryCard: {
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
    width: '100%',
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  summarySubtitle: {
    fontSize: 12,
    lineHeight: 18,
  },
  summaryIcon: {
    opacity: 0.1,
    position: 'absolute',
    right: -5,
    top: -5,
  },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    height: 60,
    marginBottom: 20,
  },
  bar: {
    flex: 1,
    borderRadius: 2,
  },
  activeBar: {
    shadowColor: '#4edea3',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  summaryButton: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  summaryButtonText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  loadMore: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 24,
  },
  loadMorePressable: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  loadMoreText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 3,
  },
});
