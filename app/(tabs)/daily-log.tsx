import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Text, TextInput, Pressable, Dimensions, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  withSequence,
  Easing,
  interpolateColor,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { 
  ArrowRight, 
  Camera, 
  Bolt, 
  Sparkles, 
  Orbit
} from 'lucide-react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Svg, { Rect, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';

import Colors from '@/constants/Colors';
import { useThemeStore } from '@/hooks/useThemeStore';
import { ANIMATION_DURATION, shouldReduceMotion } from '@/utils/animations';

const { width } = Dimensions.get('window');

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedMaterialIcons = Animated.createAnimatedComponent(MaterialIcons);

const MoodIcon = ({ index, selected, onSelect, color }: { index: number, selected: boolean, onSelect: () => void, color: string }) => {
  const scale = useSharedValue(1);
  const isSelected = useSharedValue(selected ? 1 : 0);
  const icons = [
    'sentiment-very-dissatisfied',
    'sentiment-dissatisfied',
    'sentiment-neutral',
    'sentiment-satisfied',
    'sentiment-very-satisfied'
  ];
  
  useEffect(() => {
    isSelected.value = selected ? 1 : 0;
  }, [selected]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handleSelect = () => {
    if (!selected) {
      if (!shouldReduceMotion()) {
        scale.value = withSequence(
          withSpring(1.2, { damping: 10, stiffness: 200 }),
          withSpring(1.0, { damping: 12, stiffness: 150 })
        );
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onSelect();
  };
  
  return (
    <AnimatedPressable onPress={handleSelect} style={animatedStyle}>
      <AnimatedMaterialIcons 
        name={icons[index] as any}
        size={36} 
        color={selected ? color : Colors.dark.onSurfaceVariant + '40'} 
      />
    </AnimatedPressable>
  );
};

const EffortNode = ({ num, selected, onSelect, colors }: { num: number, selected: boolean, onSelect: () => void, colors: any }) => {
  const scale = useSharedValue(selected ? 1.1 : 1);
  const isSelected = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    if (!shouldReduceMotion()) {
      scale.value = selected ? withSpring(1.1, { damping: 10, stiffness: 200 }) : withSpring(1.0, { damping: 15, stiffness: 150 });
    } else {
      scale.value = selected ? 1.1 : 1.0;
    }
    isSelected.value = selected ? 1 : 0;
  }, [selected]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handleSelect = () => {
    if (!selected) {
      if (!shouldReduceMotion()) {
        scale.value = withSequence(
          withSpring(1.15, { damping: 8, stiffness: 250 }),
          withSpring(1.1, { damping: 12, stiffness: 150 })
        );
      } else {
        scale.value = 1.1;
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onSelect();
  };

  return (
    <AnimatedPressable
      onPress={handleSelect}
      style={[
        styles.effortNode,
        selected ? styles.selectedEffortNode : { backgroundColor: colors.surfaceContainerHighest },
        animatedStyle
      ]}
    >
      {selected && (
        <View style={StyleSheet.absoluteFill}>
          <Svg width="100%" height="100%">
            <Defs>
              <SvgLinearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={colors.primary} />
                <Stop offset="100%" stopColor={colors.primaryContainer} />
              </SvgLinearGradient>
            </Defs>
            <Rect width="100%" height="100%" rx={24} fill="url(#grad)" />
          </Svg>
        </View>
      )}
      <Text style={[
        styles.effortText,
        { color: selected ? colors.onPrimary : colors.onSurface }
      ]}>
        {num}
      </Text>
    </AnimatedPressable>
  );
};

export default function LogScreen() {
  const { theme } = useThemeStore();
  const colors = Colors[theme ?? 'dark'];
  
  const [log, setLog] = useState('');
  const [effort, setEffort] = useState(3);
  const [mood, setMood] = useState(2);
  const [isFocused, setIsFocused] = useState(false);

  const reduceMotion = shouldReduceMotion();

  // Screen entrance animations
  const welcomeOpacity = useSharedValue(reduceMotion ? 1 : 0);
  const welcomeTranslateY = useSharedValue(reduceMotion ? 0 : 30);
  const inputOpacity = useSharedValue(reduceMotion ? 1 : 0);
  const inputTranslateY = useSharedValue(reduceMotion ? 0 : 30);
  const bentoOpacity = useSharedValue(reduceMotion ? 1 : 0);
  const bentoTranslateY = useSharedValue(reduceMotion ? 0 : 30);
  const uploadOpacity = useSharedValue(reduceMotion ? 1 : 0);
  const uploadTranslateY = useSharedValue(reduceMotion ? 0 : 30);
  const submitOpacity = useSharedValue(reduceMotion ? 1 : 0);
  const submitTranslateY = useSharedValue(reduceMotion ? 0 : 30);
  const quoteOpacity = useSharedValue(reduceMotion ? 1 : 0);
  const quoteTranslateY = useSharedValue(reduceMotion ? 0 : 30);

  // Text input focus glow
  const focusGlow = useSharedValue(0);

  // Submit button press
  const submitScale = useSharedValue(1);

  // Upload zone press
  const uploadScale = useSharedValue(1);
  const uploadIconScale = useSharedValue(1);

  useEffect(() => {
    if (!reduceMotion) {
      welcomeOpacity.value = withDelay(0, withSpring(1, { damping: 15, stiffness: 150 }));
      welcomeTranslateY.value = withDelay(0, withSpring(0, { damping: 15, stiffness: 150 }));
      
      inputOpacity.value = withDelay(100, withSpring(1, { damping: 15, stiffness: 150 }));
      inputTranslateY.value = withDelay(100, withSpring(0, { damping: 15, stiffness: 150 }));
      
      bentoOpacity.value = withDelay(200, withSpring(1, { damping: 15, stiffness: 150 }));
      bentoTranslateY.value = withDelay(200, withSpring(0, { damping: 15, stiffness: 150 }));
      
      uploadOpacity.value = withDelay(300, withSpring(1, { damping: 15, stiffness: 150 }));
      uploadTranslateY.value = withDelay(300, withSpring(0, { damping: 15, stiffness: 150 }));
      
      submitOpacity.value = withDelay(400, withSpring(1, { damping: 15, stiffness: 150 }));
      submitTranslateY.value = withDelay(400, withSpring(0, { damping: 15, stiffness: 150 }));
      
      quoteOpacity.value = withDelay(500, withSpring(1, { damping: 15, stiffness: 150 }));
      quoteTranslateY.value = withDelay(500, withSpring(0, { damping: 15, stiffness: 150 }));
    }
  }, []);

  const welcomeStyle = useAnimatedStyle(() => ({
    opacity: welcomeOpacity.value,
    transform: [{ translateY: welcomeTranslateY.value }],
  }));

  const inputStyle = useAnimatedStyle(() => ({
    opacity: inputOpacity.value,
    transform: [{ translateY: inputTranslateY.value }],
  }));

  const bentoStyle = useAnimatedStyle(() => ({
    opacity: bentoOpacity.value,
    transform: [{ translateY: bentoTranslateY.value }],
  }));

  const uploadStyle = useAnimatedStyle(() => ({
    opacity: uploadOpacity.value,
    transform: [{ translateY: uploadTranslateY.value }, { scale: uploadScale.value }],
  }));

  const submitStyle = useAnimatedStyle(() => ({
    opacity: submitOpacity.value,
    transform: [{ translateY: submitTranslateY.value }, { scale: submitScale.value }],
  }));

  const quoteStyle = useAnimatedStyle(() => ({
    opacity: quoteOpacity.value,
    transform: [{ translateY: quoteTranslateY.value }],
  }));

  const textInputGlowStyle = useAnimatedStyle(() => {
    const glowColor = interpolateColor(
      focusGlow.value,
      [0, 1],
      ['transparent', colors.secondary]
    );
    return {
      borderBottomColor: glowColor,
    };
  });

  const handleFocus = () => {
    setIsFocused(true);
    if (!reduceMotion) {
      focusGlow.value = withTiming(1, { duration: ANIMATION_DURATION.SHORT, easing: Easing.out(Easing.ease) });
    } else {
      focusGlow.value = 1;
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (!reduceMotion) {
      focusGlow.value = withTiming(0, { duration: ANIMATION_DURATION.SHORT, easing: Easing.out(Easing.ease) });
    } else {
      focusGlow.value = 0;
    }
  };

  const handleSubmitPress = () => {
    if (!reduceMotion) {
      submitScale.value = withSequence(
        withSpring(0.97, { damping: 12, stiffness: 200 }),
        withSpring(1, { damping: 10, stiffness: 150 })
      );
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleUploadPressIn = () => {
    if (!reduceMotion) {
      uploadScale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
      uploadIconScale.value = withSequence(
        withSpring(1.15, { damping: 10, stiffness: 200 }),
        withSpring(1.0, { damping: 12, stiffness: 150 })
      );
    }
  };

  const handleUploadPressOut = () => {
    if (!reduceMotion) {
      uploadScale.value = withSpring(1, { damping: 15, stiffness: 150 });
    }
  };

  const today = new Date();
  const dateString = `Daily Log — ${today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Background Glows */}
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

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.welcomeSection, welcomeStyle]}>
          <Text style={[styles.title, { color: colors.onSurface }]}>Unearth Today.</Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>{dateString.toUpperCase()}</Text>
        </Animated.View>

        {/* Text Input */}
        <Animated.View style={[styles.inputSection, inputStyle]}>
          <TextInput
            style={[
              styles.textArea,
              textInputGlowStyle,
              { 
                backgroundColor: colors.surfaceContainerHighest + '80',
                color: colors.onSurface,
                borderColor: isFocused ? colors.secondary : 'transparent',
              }
            ]}
            placeholder="What did you unearth today?..."
            placeholderTextColor={colors.onSurfaceVariant + '40'}
            multiline
            numberOfLines={6}
            value={log}
            onChangeText={setLog}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
        </Animated.View>

        {/* Bento Metrics */}
        <Animated.View style={[styles.bentoContainer, bentoStyle]}>
          {/* Effort Metric */}
          <View style={[styles.bentoCard, { backgroundColor: colors.surfaceContainerLow }]}>
            <View style={styles.bentoHeader}>
              <Text style={[styles.bentoTitle, { color: colors.onSurfaceVariant }]}>EFFORT</Text>
              <Bolt size={18} color={colors.primary} fill={colors.primary} />
            </View>
            <View style={styles.effortSelector}>
              {[1, 2, 3, 4, 5].map((num) => (
                <EffortNode 
                  key={num} 
                  num={num} 
                  selected={effort === num} 
                  onSelect={() => setEffort(num)} 
                  colors={colors}
                />
              ))}
            </View>
          </View>

          {/* Mood Metric */}
          <View style={[styles.bentoCard, { backgroundColor: colors.surfaceContainerLow }]}>
            <View style={styles.bentoHeader}>
              <Text style={[styles.bentoTitle, { color: colors.onSurfaceVariant }]}>MOOD</Text>
              <Sparkles size={18} color={colors.secondary} fill={colors.secondary} />
            </View>
            <View style={styles.moodSelector}>
              {[0, 1, 2, 3, 4].map((idx) => (
                <MoodIcon 
                  key={idx} 
                  index={idx} 
                  selected={mood === idx} 
                  onSelect={() => setMood(idx)} 
                  color={colors.primary}
                />
              ))}
            </View>
          </View>
        </Animated.View>

        {/* Upload Zone */}
        <AnimatedPressable 
          style={[styles.uploadZone, { backgroundColor: colors.surfaceContainerLow }, uploadStyle]}
          onPressIn={handleUploadPressIn}
          onPressOut={handleUploadPressOut}
        >
          <Animated.View style={[styles.uploadIconContainer, { backgroundColor: colors.surfaceContainerHighest }, { transform: [{ scale: uploadIconScale.value }] }]}>
            <Camera size={24} color={colors.primary} />
          </Animated.View>
          <View>
            <Text style={[styles.uploadTitle, { color: colors.onSurface }]}>Capture the moment</Text>
            <Text style={[styles.uploadSubtitle, { color: colors.onSurfaceVariant }]}>Add a visual reference to your momentum</Text>
          </View>
        </AnimatedPressable>

        {/* Submit Button */}
        <AnimatedPressable 
          style={[styles.submitButton, { backgroundColor: colors.primary }, submitStyle]}
          onPress={handleSubmitPress}
        >
          <Text style={[styles.submitButtonText, { color: colors.onPrimary }]}>Commit Entry</Text>
          <ArrowRight size={20} color={colors.onPrimary} />
        </AnimatedPressable>

        {/* Quote Decoration */}
        <Animated.View style={[styles.quoteSection, quoteStyle]}>
          <Text style={[styles.quoteText, { color: colors.outline }]}>
            PROGRESS IS THE ACT OF UNEARTHING LIGHT.
          </Text>
        </Animated.View>

        {/* Padding for bottom nav */}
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
    top: -100,
    left: -100,
    width: 400,
    height: 400,
    borderRadius: 200,
    zIndex: -1,
  },
  glowSecondary: {
    position: 'absolute',
    bottom: 100,
    right: -150,
    width: 350,
    height: 350,
    borderRadius: 175,
    zIndex: -1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  welcomeSection: {
    marginBottom: 32,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1.5,
    marginTop: 4,
  },
  inputSection: {
    marginBottom: 24,
  },
  textArea: {
    borderRadius: 16,
    padding: 20,
    fontSize: 16,
    minHeight: 160,
    textAlignVertical: 'top',
    borderWidth: 2,
  },
  bentoContainer: {
    gap: 16,
    marginBottom: 24,
  },
  bentoCard: {
    borderRadius: 24,
    padding: 24,
    gap: 16,
  },
  bentoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bentoTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  effortSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  effortNode: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  selectedEffortNode: {
    shadowColor: '#4edea3',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  effortText: {
    fontSize: 18,
    fontWeight: 'bold',
    zIndex: 1,
  },
  moodSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  uploadZone: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 24,
    gap: 16,
    marginBottom: 32,
  },
  uploadIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  uploadSubtitle: {
    fontSize: 12,
  },
  submitButton: {
    height: 64,
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#4edea3',
    shadowOpacity: 0.2,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  quoteSection: {
    marginTop: 48,
    alignItems: 'center',
  },
  quoteText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 3,
    textAlign: 'center',
    opacity: 0.6,
  },
});
