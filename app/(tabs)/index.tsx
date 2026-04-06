import * as Haptics from 'expo-haptics';
import { Flame, Orbit, TrendingUp } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Dimensions, ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

import Colors from '@/constants/Colors';
import { useFlameAnimation } from '@/hooks/useFlameAnimation';
import { useThemeStore } from '@/hooks/useThemeStore';
import { ANIMATION_DURATION, shouldReduceMotion } from '@/utils/animations';

const { width } = Dimensions.get('window');

const ScoreDisplay = ({ scoreValue, color }: { scoreValue: any, color: string }) => {
  const [score, setScore] = React.useState(0);

  // Sync reanimated value to JS thread for text rendering (no crash on RN 0.77 / React 19)
  useAnimatedReaction(
    () => scoreValue.value,
    (v: number) => {
      runOnJS(setScore)(v);
    }
  );

  return (
    <Text style={[styles.momentumScore, { color }]}>
      {score.toFixed(0)}
    </Text>
  );
};

const PHOTOS = [
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBJdQBGugVp3lIEj1gxF9MEobyeV7N7DGa6p9MTLPVZwzeWGkqUCmBh04u2jTNUuM9M1OmQQ7nAsNIFmYGlJbI99XeQVwdg6_dsIUrQ5MiBX-toATuVNRcWiZERtCh_O20yq9lVoY1CFHOzXaDmJAa_yfgQ6cTmHC6nT4Fip5zHe8w_1utkJStHMNAgr9KgVOelMfifSSfN3nd_UGIn0blc-8qoxWaYFXiOiAl1DOG1IYZ6ZVXcOMM0GsxNXIKp41zth7FYAHp4M3o',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAyqTppkPd8mVZnWI5BEqVwVGiVO4ac1yZtSP_wXjLAXF_M4GPC_awQPHJqhk8aSalrYDYCgYpShC3WH69aV50tVsHhr1ZXwKt98xzLpIiuvITnnb7OjG-mwjNhTEWAFQXtSgIfet0OTnVyE_Wq9-vIOIFgCNHB1wRMVPMVN1XlDBcon8vfVvqFRhvP-YzB8WymwoXHhGXy2EZpaR_CIphWhTW_-MhtKXq81xkvX6_hpLApTs5Nuu5fItMmStQ_YwK6RyI8Dhlt9WU',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuCNQQg2jvYz87_9Dxa1oX8OlMsQVhQJuOWHdileL3exf14Rb3A7CYr74w0ZcSfnNkTbr5H2Ff9zNSY28oHTqyoFHO2SEHjZ9xXmrcPBr-RXu1jW3bRRzYl7mWvJDNO2_mmYOFvO92_FMfdlHtr3C_G0PPf488xcxcrceWRuSBa2fj4u7zfWdI_RRLG3KcaqJmR2u5w9w-DkTxBC1K0kwPPOIyZoibBq6QxbcJKmPJMF3mDNb1-w0AqUhh8590hIMa0lMdj7ykl-64',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBD9GCtgcwsqr8IspGAHR-jEk9uVxoPpA0xNkUJvz2fwg-BQTYYwdGSKzSv3o2rLCTT-B5-hEoqjXw87AAnGWzZ7n4LLxxcaFPh14iRaWCx9uNjy1AlyVtgjCegp6RCsD0SRD3J4TMvOUYaGyOJa1eem7RyVw8pKR4gRBmvyF8tlPVysLmLBI7AHV2RT-CTo467281h-TZhyStLROmuQUVU78TQaweC0Or8DLEeRi0CjIfyuE01qtFEQwWP-Xoj4x_DO1rEbcnAtb8'
];

const AnimatedPath = Animated.createAnimatedComponent(Path);

const PulsingNode = ({ x, y, r, color, delay = 0 }: { x: number, y: number, r: number, color: string, delay?: number }) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.6);

  useEffect(() => {
    if (shouldReduceMotion()) {
      scale.value = 1;
      opacity.value = 0.6;
      return;
    }
    scale.value = withDelay(delay, withRepeat(withTiming(1.5, { duration: 1500 }), -1, true));
    opacity.value = withDelay(delay, withRepeat(withTiming(0.2, { duration: 1500 }), -1, true));
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={{ position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ width: r * 2, height: r * 2, borderRadius: r, backgroundColor: color }, animatedStyle]} />
      <View style={{ position: 'absolute', width: r * 1.5, height: r * 1.5, borderRadius: r, backgroundColor: color }} />
    </View>
  );
};

const BRANCHES = [
  { d: "M100 190 L100 150", delay: 0 },
  { d: "M100 150 L80 120", delay: 100 },
  { d: "M100 150 L120 120", delay: 100 },
  { d: "M80 120 L60 100", delay: 200 },
  { d: "M80 120 L90 95", delay: 200 },
  { d: "M120 120 L140 100", delay: 200 },
  { d: "M120 120 L110 95", delay: 200 },
  { d: "M60 100 L45 85", delay: 300 },
  { d: "M60 100 L65 75", delay: 300 },
  { d: "M140 100 L155 85", delay: 300 },
  { d: "M140 100 L135 75", delay: 300 },
];

const AnimatedBranch = ({ d, delay }: { d: string, delay: number }) => {
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (shouldReduceMotion()) {
      opacity.value = 1;
      return;
    }
    opacity.value = withDelay(
      delay,
      withTiming(1, {
        duration: ANIMATION_DURATION.LONG,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [delay]);

  const animatedProps = useAnimatedProps(() => ({
    strokeOpacity: opacity.value,
    fillOpacity: opacity.value,
  }));

  return <AnimatedPath d={d} animatedProps={animatedProps as any} />;
};

const FractalTree = () => {
  const { theme } = useThemeStore();
  const colors = Colors[theme ?? 'dark'];

  return (
    <View style={styles.treeContainer}>
      <Svg width="100%" height="100%" viewBox="0 0 200 200" style={styles.svg}>
        <Defs>
          <LinearGradient id="treeGrad" x1="0%" y1="100%" x2="0%" y2="0%">
            <Stop offset="0%" stopColor={colors.primary} stopOpacity="1" />
            <Stop offset="100%" stopColor={colors.secondary} stopOpacity="0.8" />
          </LinearGradient>
        </Defs>
        <G stroke="url(#treeGrad)" strokeWidth="1.5" strokeLinecap="round" fill="none">
          {BRANCHES.map((branch, i) => (
            <AnimatedBranch key={i} d={branch.d} delay={branch.delay} />
          ))}
        </G>
      </Svg>
      <PulsingNode x={width * 0.205} y={width * 0.405} r={4} color={colors.primary} />
      <PulsingNode x={width * 0.755} y={width * 0.405} r={4} color={colors.primary} delay={500} />
      <PulsingNode x={width * 0.48} y={width * 0.23} r={6} color={colors.secondary} delay={1000} />
    </View>
  );
};

const ExcavationGridCell = ({ 
  cell, 
  index, 
  cellWidth, 
  colors, 
  isHighlighted 
}: { 
  cell: { type: string, photo: string | null }, 
  index: number, 
  cellWidth: number, 
  colors: any, 
  isHighlighted: boolean 
}) => {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    const delay = index * 15;
    if (shouldReduceMotion()) {
      opacity.value = 1;
      scale.value = 1;
      return;
    }
    opacity.value = withDelay(delay, withTiming(1, { duration: ANIMATION_DURATION.SHORT }));
    scale.value = withDelay(delay, withTiming(1, { duration: ANIMATION_DURATION.MEDIUM, easing: Easing.out(Easing.cubic) }));
  }, [index]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.gridCell,
        {
          width: cellWidth,
          backgroundColor: cell.type === 'high' ? colors.primary :
                           cell.type === 'medium' ? colors.primary + '66' :
                           colors.surfaceContainerHighest
        },
        isHighlighted ? styles.highlightedCell : {},
        { overflow: 'hidden' },
        animatedStyle,
      ]}
    >
      {cell.photo && (
        <ImageBackground
          source={{ uri: cell.photo }}
          style={{ width: '100%', height: '100%', opacity: cell.type === 'high' ? 0.6 : 0.3 }}
          resizeMode="cover"
        />
      )}
    </Animated.View>
  );
};

const ExcavationGrid = () => {
  const { theme } = useThemeStore();
  const colors = Colors[theme ?? 'dark'];

  const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  const cells = Array(28).fill(0).map((_, i) => {
    let type = 'low';
    let photo = null;
    if (i === 0) { type = 'medium'; photo = PHOTOS[0]; }
    if (i === 2) { type = 'medium'; photo = PHOTOS[1]; }
    if (i === 14) { type = 'medium'; photo = PHOTOS[2]; }
    if (i === 23) { type = 'high'; photo = PHOTOS[3]; }
    
    if (i === 3 || i === 7 || i === 8 || i === 9 || i === 15 || i === 16 || i === 17 || i === 18) type = 'high';
    else if (i === 10 || i === 11 || i === 19 || i === 21 || i === 22) type = 'medium';
    
    return { type, photo };
  });

  const GAP = 10;
  const GRID_CARD_PADDING = 20;
  const SCREEN_PADDING = 24;
  const availableWidth = width - (SCREEN_PADDING * 2) - (GRID_CARD_PADDING * 2);
  const cellWidth = (availableWidth - (GAP * 6)) / 7;

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>Excavation Grid</Text>
          <Text style={[styles.sectionSubtitle, { color: colors.onSurfaceVariant }]}>UNEARTHING PAST FOCUS</Text>
        </View>
        <View style={styles.legend}>
          <View style={[styles.legendItem, { backgroundColor: colors.surfaceContainerHighest }]} />
          <View style={[styles.legendItem, { backgroundColor: colors.primary + '33' }]} />
          <View style={[styles.legendItem, { backgroundColor: colors.primary + '99' }]} />
          <View style={[styles.legendItem, { backgroundColor: colors.primary }]} />
        </View>
      </View>
      <View style={[styles.gridCard, { backgroundColor: colors.surfaceContainerHighest + '99' }]}>
        <View style={[styles.gridHeader, { gap: GAP }]}>
          {days.map(day => (
            <Text key={day} style={[styles.gridLabel, { width: cellWidth, color: colors.onSurfaceVariant + '80' }]}>{day}</Text>
          ))}
        </View>
        <View style={[styles.grid, { gap: GAP }]}>
          {cells.map((cell, i) => (
            <ExcavationGridCell
              key={i}
              cell={cell}
              index={i}
              cellWidth={cellWidth}
              colors={colors}
              isHighlighted={i === 23}
            />
          ))}
        </View>
      </View>
    </View>
  );
};

const StatsBento = () => {
  const { theme } = useThemeStore();
  const colors = Colors[theme ?? 'dark'];

  const largeCardOpacity = useSharedValue(0);
  const largeCardTranslateY = useSharedValue(30);
  const smallCard1Opacity = useSharedValue(0);
  const smallCard1TranslateY = useSharedValue(30);
  const smallCard2Opacity = useSharedValue(0);
  const smallCard2TranslateY = useSharedValue(30);
  const trendOpacity = useSharedValue(0);

  useEffect(() => {
    if (shouldReduceMotion()) {
      largeCardOpacity.value = 1;
      largeCardTranslateY.value = 0;
      smallCard1Opacity.value = 1;
      smallCard1TranslateY.value = 0;
      smallCard2Opacity.value = 1;
      smallCard2TranslateY.value = 0;
      trendOpacity.value = 1;
      return;
    }
    largeCardOpacity.value = withTiming(1, { duration: ANIMATION_DURATION.MEDIUM });
    largeCardTranslateY.value = withTiming(0, { duration: ANIMATION_DURATION.MEDIUM, easing: Easing.out(Easing.cubic) });
    smallCard1Opacity.value = withDelay(100, withTiming(1, { duration: ANIMATION_DURATION.MEDIUM }));
    smallCard1TranslateY.value = withDelay(100, withTiming(0, { duration: ANIMATION_DURATION.MEDIUM, easing: Easing.out(Easing.cubic) }));
    smallCard2Opacity.value = withDelay(150, withTiming(1, { duration: ANIMATION_DURATION.MEDIUM }));
    smallCard2TranslateY.value = withDelay(150, withTiming(0, { duration: ANIMATION_DURATION.MEDIUM, easing: Easing.out(Easing.cubic) }));
    trendOpacity.value = withDelay(400, withTiming(1, { duration: ANIMATION_DURATION.SHORT }));
  }, []);

  const largeCardStyle = useAnimatedStyle(() => ({
    opacity: largeCardOpacity.value,
    transform: [{ translateY: largeCardTranslateY.value }],
  }));

  const smallCard1Style = useAnimatedStyle(() => ({
    opacity: smallCard1Opacity.value,
    transform: [{ translateY: smallCard1TranslateY.value }],
  }));

  const smallCard2Style = useAnimatedStyle(() => ({
    opacity: smallCard2Opacity.value,
    transform: [{ translateY: smallCard2TranslateY.value }],
  }));

  const trendStyle = useAnimatedStyle(() => ({
    opacity: trendOpacity.value,
  }));

  return (
    <View style={styles.bentoGrid}>
      <Animated.View style={[styles.bentoLarge, { backgroundColor: colors.surfaceContainerLow }, largeCardStyle]}>
        <Text style={[styles.bentoLabel, { color: colors.onSurfaceVariant }]}>WEEKLY VOLUME</Text>
        <View>
          <Text style={[styles.bentoValueLarge, { color: colors.primary }]}>42.8h</Text>
          <Animated.View style={[styles.trend, trendStyle]}>
            <TrendingUp size={14} color="#4ade80" />
            <Text style={styles.trendText}>+12%</Text>
          </Animated.View>
        </View>
      </Animated.View>
      <View style={{ flex: 1, gap: 12 }}>
        <Animated.View style={[styles.bentoSmall, { backgroundColor: colors.surfaceContainerHigh }, smallCard1Style]}>
          <Text style={[styles.bentoLabel, { color: colors.onSurfaceVariant }]}>FOCUS</Text>
          <Text style={[styles.bentoValue, { color: colors.onSurface }]}>92%</Text>
        </Animated.View>
        <Animated.View style={[styles.bentoSmall, { backgroundColor: colors.surfaceContainerHigh }, smallCard2Style]}>
          <Text style={[styles.bentoLabel, { color: colors.onSurfaceVariant }]}>LOGS</Text>
          <Text style={[styles.bentoValue, { color: colors.onSurface }]}>154</Text>
        </Animated.View>
      </View>
    </View>
  );
};

export default function HomeScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme ?? 'dark'];

  const scoreValue = useSharedValue(0);
  const scoreGlow = useSharedValue(0.4);
  const headerTranslateY = useSharedValue(-50);
  const headerOpacity = useSharedValue(0);
  const scoreBadgeOpacity = useSharedValue(0);
  const orbitRotation = useSharedValue(0);
  const glowPrimaryScale = useSharedValue(1);
  const glowPrimaryOpacity = useSharedValue(0.6);
  const glowSecondaryScale = useSharedValue(1);
  const glowSecondaryOpacity = useSharedValue(0.6);

  useEffect(() => {
    if (shouldReduceMotion()) {
      scoreValue.value = 84;
      scoreGlow.value = 0.4;
      headerTranslateY.value = 0;
      headerOpacity.value = 1;
      scoreBadgeOpacity.value = 1;
      orbitRotation.value = 0;
      glowPrimaryScale.value = 1;
      glowPrimaryOpacity.value = 0.6;
      glowSecondaryScale.value = 1;
      glowSecondaryOpacity.value = 0.6;
      return;
    }

    scoreValue.value = withTiming(84, {
      duration: ANIMATION_DURATION.LONG,
      easing: Easing.out(Easing.exp),
    });

    scoreGlow.value = withRepeat(
      withTiming(0.6, { duration: 2000, easing: Easing.sin }),
      -1,
      true,
    );

    headerTranslateY.value = withTiming(0, {
      duration: ANIMATION_DURATION.SHORT,
      easing: Easing.bezier(0, 0, 0.2, 1),
    });
    headerOpacity.value = withTiming(1, { duration: ANIMATION_DURATION.SHORT });
    scoreBadgeOpacity.value = withDelay(150, withTiming(1, { duration: ANIMATION_DURATION.SHORT }));

    orbitRotation.value = withRepeat(
      withTiming(360, { duration: 20000, easing: Easing.linear }),
      -1,
      false,
    );

    glowPrimaryScale.value = withRepeat(
      withTiming(1.05, { duration: 10000, easing: Easing.sin }),
      -1,
      true,
    );
    glowPrimaryOpacity.value = withRepeat(
      withTiming(1, { duration: 10000, easing: Easing.sin }),
      -1,
      true,
    );
    glowSecondaryScale.value = withRepeat(
      withTiming(1.05, { duration: 12000, easing: Easing.sin }),
      -1,
      true,
    );
    glowSecondaryOpacity.value = withRepeat(
      withTiming(1, { duration: 12000, easing: Easing.sin }),
      -1,
      true,
    );
  }, []);

  const scoreStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 }],
  }));

  const animatedTextProps = useAnimatedProps(() => {
    return {
      text: scoreValue.value.toFixed(0),
    } as any;
  });

  const scoreGlowStyle = useAnimatedStyle(() => ({
    opacity: scoreGlow.value,
  }));

  const headerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: headerTranslateY.value }],
    opacity: headerOpacity.value,
  }));

  const scoreBadgeStyle = useAnimatedStyle(() => ({
    opacity: scoreBadgeOpacity.value,
  }));

  const orbitStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${orbitRotation.value}deg` }],
  }));

  const glowPrimaryStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowPrimaryScale.value }],
    opacity: glowPrimaryOpacity.value,
  }));

  const glowSecondaryStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowSecondaryScale.value }],
    opacity: glowSecondaryOpacity.value,
  }));

  const { scale: flameScale, opacity: flameOpacity, glowOpacity: flameGlow } = useFlameAnimation();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Atmosphere Glow */}
      <Animated.View style={[styles.glowPrimary, { backgroundColor: colors.primary + '1A' }, glowPrimaryStyle]} />
      <Animated.View style={[styles.glowSecondary, { backgroundColor: colors.secondary + '1A' }, glowSecondaryStyle]} />

      {/* Header */}
      <Animated.View style={[styles.header, headerStyle]}>
        <View style={styles.headerLeft}>
          <Animated.View style={orbitStyle}>
            <Orbit size={24} color={colors.primary} />
          </Animated.View>
          <Text style={[styles.logoText, { color: colors.primary }]}>MOMENTUM MIRROR</Text>
        </View>
        <Animated.View style={[styles.scoreBadge, { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.outlineVariant + '40' }, scoreBadgeStyle]}>
          <Text style={[styles.scoreBadgeText, { color: colors.onSurface }]}>SCORE: 84</Text>
        </Animated.View>
      </Animated.View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <View style={styles.heroText}>
            <Animated.View style={[scoreGlowStyle, { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: colors.primary + '40', top: '50%', left: '50%', marginLeft: -60, marginTop: -60 }]} />
            <ScoreDisplay scoreValue={scoreValue} color={colors.primary} />
            <Text style={[styles.momentumLabel, { color: colors.onSurfaceVariant }]}>GLOBAL MOMENTUM</Text>
          </View>
          
          <View style={styles.treeWrapper}>
            <FractalTree />
            
            {/* Momentum Flame FAB */}
            <View style={styles.flameFabContainer}>
              <Pressable
                onPress={() => {
                  if (!shouldReduceMotion()) {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }
                }}
              >
                <Animated.View style={[styles.flameFab, { backgroundColor: colors.secondaryContainer }, flameScale, flameOpacity]}>
                  <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: 32, backgroundColor: colors.secondary + '40' }, flameGlow]} />
                  <Flame size={32} color={colors.onSecondary} fill={colors.onSecondary} />
                </Animated.View>
              </Pressable>
              <Text style={[styles.streakText, { color: colors.secondary }]}>12 DAY STREAK</Text>
            </View>
          </View>
        </View>

        <ExcavationGrid />
        
        <StatsBento />

        {/* Space for Bottom Bar */}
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
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  scoreBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  glowPrimary: {
    position: 'absolute',
    top: -100,
    left: -100,
    width: 400,
    height: 400,
    borderRadius: 200,
    zIndex: -1,
  },
  glowSecondary: {
    position: 'absolute',
    top: 200,
    right: -150,
    width: 350,
    height: 350,
    borderRadius: 175,
    zIndex: -1,
  },
  hero: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  heroText: {
    alignItems: 'center',
    marginBottom: 16,
  },
  momentumScore: {
    fontSize: 84,
    fontWeight: 'bold',
    letterSpacing: -2,
    textShadowColor: 'rgba(78, 222, 163, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  momentumLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 4,
    marginTop: -8,
  },
  treeWrapper: {
    width: width * 0.8,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  treeContainer: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    width: '100%',
    height: '100%',
  },
  flameFabContainer: {
    position: 'absolute',
    bottom: -20,
    alignItems: 'center',
  },
  flameFab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#adc6ff',
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  streakText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  section: {
    marginTop: 48,
    gap: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '500',
  },
  sectionSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 2,
  },
  legend: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 4,
  },
  legendItem: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  gridCard: {
    padding: 20,
    borderRadius: 32,
  },
  gridHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  gridLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridCell: {
    aspectRatio: 1,
    borderRadius: 6,
  },
  highlightedCell: {
    borderWidth: 2,
    borderColor: '#adc6ff',
    shadowColor: 'rgba(173, 198, 255, 0.4)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 5,
  },
  bentoGrid: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 12,
  },
  bentoLarge: {
    flex: 2,
    height: 160,
    padding: 16,
    borderRadius: 24,
    justifyContent: 'space-between',
  },
  bentoSmall: {
    flex: 1,
    height: 160,
    padding: 16,
    borderRadius: 24,
    justifyContent: 'space-between',
  },
  bentoLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  bentoValueLarge: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  bentoValue: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  trend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  trendText: {
    color: '#4ade80',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
