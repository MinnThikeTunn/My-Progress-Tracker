import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Text, Pressable, Switch, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { 
  Orbit, 
  ChevronRight, 
  Bell, 
  Moon, 
  Gauge, 
  Brain, 
  LogOut,
  ChevronDown
} from 'lucide-react-native';
import Svg, { Rect, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';

import Colors from '@/constants/Colors';
import { useThemeStore } from '@/hooks/useThemeStore';
import { ANIMATION_DURATION, shouldReduceMotion } from '@/utils/animations';

const { width } = Dimensions.get('window');

const SettingsItem = ({ 
  icon: Icon, 
  title, 
  subtitle, 
  value, 
  onValueChange, 
  isLast = false,
  iconColor
}: { 
  icon: any, 
  title: string, 
  subtitle: string, 
  value?: boolean, 
  onValueChange?: (val: boolean) => void,
  isLast?: boolean,
  iconColor: string
}) => {
  const { theme } = useThemeStore();
  const colors = Colors[theme ?? 'dark'];
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleSwitchChange = (val: boolean) => {
    if (!shouldReduceMotion()) {
      scale.value = withSequence(
        withTiming(0.98, { duration: ANIMATION_DURATION.MICRO, easing: Easing.out(Easing.ease) }),
        withSpring(1, { damping: 15, stiffness: 200 })
      );
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onValueChange?.(val);
  };

  return (
    <Animated.View style={[styles.settingsItem, !isLast && { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant + '1A' }, animatedStyle]}>
      <View style={styles.settingsItemLeft}>
        <View style={styles.iconWrapper}>
          <Icon size={20} color={iconColor} />
        </View>
        <View>
          <Text style={[styles.settingsItemTitle, { color: colors.onSurface }]}>{title}</Text>
          <Text style={[styles.settingsItemSubtitle, { color: colors.onSurfaceVariant }]}>{subtitle}</Text>
        </View>
      </View>
      {onValueChange !== undefined ? (
        <Switch
          value={value}
          onValueChange={handleSwitchChange}
          trackColor={{ false: colors.surfaceContainerHighest, true: colors.primary }}
          thumbColor={colors.onPrimary}
          ios_backgroundColor={colors.surfaceContainerHighest}
        />
      ) : (
        <ChevronRight size={20} color={colors.onSurfaceVariant} />
      )}
    </Animated.View>
  );
};

const AnimatedSectionTitle = ({ children, delay, color }: { children: React.ReactNode; delay: number; color: string }) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    const timer = setTimeout(() => {
      opacity.value = withTiming(1, { duration: ANIMATION_DURATION.MEDIUM, easing: Easing.out(Easing.ease) });
      translateY.value = withTiming(0, { duration: ANIMATION_DURATION.MEDIUM, easing: Easing.out(Easing.ease) });
    }, delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.Text style={[styles.sectionTitle, { color }, animatedStyle]}>
      {children}
    </Animated.Text>
  );
};

const AnimatedProfileCard = ({ children, style }: { children: React.ReactNode; style: any }) => {
  const scale = useSharedValue(0.95);
  const translateX = useSharedValue(-30);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (!shouldReduceMotion()) {
      scale.value = withSpring(1, { damping: 15, stiffness: 150 });
      translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
      opacity.value = withTiming(1, { duration: ANIMATION_DURATION.MEDIUM });
    } else {
      scale.value = 1;
      translateX.value = 0;
      opacity.value = 1;
    }
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateX: translateX.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

const AnimatedPickerCard = ({ children, style }: { children: React.ReactNode; style: any }) => {
  const scale = useSharedValue(1);
  const [expanded, setExpanded] = useState(false);
  const chevronRotation = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const chevronAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronRotation.value}deg` }],
  }));

  const handlePress = () => {
    Haptics.selectionAsync();
    if (!shouldReduceMotion()) {
      scale.value = withSequence(
        withTiming(0.98, { duration: ANIMATION_DURATION.MICRO, easing: Easing.out(Easing.ease) }),
        withSpring(1, { damping: 15, stiffness: 200 })
      );
      const newExpanded = !expanded;
      setExpanded(newExpanded);
      chevronRotation.value = withTiming(newExpanded ? 180 : 0, { duration: ANIMATION_DURATION.SHORT, easing: Easing.out(Easing.ease) });
    } else {
      setExpanded(!expanded);
    }
  };

  return (
    <Pressable onPressIn={() => {
      if (!shouldReduceMotion()) {
        scale.value = withTiming(0.98, { duration: ANIMATION_DURATION.MICRO });
      }
    }} onPress={handlePress}>
      <Animated.View style={[style, animatedStyle]}>
        {children}
        <Animated.View style={chevronAnimatedStyle}>
          <ChevronDown size={16} color={Colors[useThemeStore().theme ?? 'dark'].onSurfaceVariant} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

const AnimatedSignOutButton = ({ onPress }: { onPress: () => void }) => {
  const { theme } = useThemeStore();
  const colors = Colors[theme ?? 'dark'];
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!shouldReduceMotion()) {
      scale.value = withTiming(0.97, { duration: ANIMATION_DURATION.MICRO, easing: Easing.out(Easing.ease) });
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handlePressOut = () => {
    if (!shouldReduceMotion()) {
      scale.value = withSpring(1, { damping: 15, stiffness: 200 });
    }
  };

  return (
    <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress}>
      <Animated.View style={[styles.signOutButton, { backgroundColor: (colors.error || '#ffb4ab') + '1A', borderColor: (colors.error || '#ffb4ab') + '33' }, animatedStyle]}>
        <LogOut size={16} color={colors.error || '#ffb4ab'} />
        <Text style={[styles.signOutText, { color: colors.error || '#ffb4ab' }]}>SIGN OUT OF MIRROR</Text>
      </Animated.View>
    </Pressable>
  );
};

export default function SettingsScreen() {
  const { theme, toggleTheme } = useThemeStore();
  const colors = Colors[theme ?? 'dark'];

  const [notifications, setNotifications] = useState(true);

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

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroSection}>
          <Text style={[styles.title, { color: colors.onSurface }]}>Settings</Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
            Calibrate your digital excavation experience.
          </Text>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <AnimatedSectionTitle delay={100} color={colors.primary}>ACCOUNT</AnimatedSectionTitle>
          <AnimatedProfileCard style={styles.profileCard}>
            <View style={[styles.profileCardInner, { backgroundColor: colors.surfaceContainerLow }]}>
              <View style={styles.profileInfo}>
                <View style={[styles.avatar, { backgroundColor: colors.surfaceContainerHighest }]}>
                  <Text style={[styles.avatarText, { color: colors.onSurface }]}>AR</Text>
                </View>
                <View>
                  <Text style={[styles.profileName, { color: colors.onSurface }]}>Alex River</Text>
                  <Text style={[styles.profileEmail, { color: colors.onSurfaceVariant }]}>alex.river@excavation.io</Text>
                </View>
              </View>
              <ChevronRight size={20} color={colors.onSurfaceVariant} />
            </View>
          </AnimatedProfileCard>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <AnimatedSectionTitle delay={200} color={colors.primary}>PREFERENCES</AnimatedSectionTitle>
          <View style={[styles.settingsGroup, { backgroundColor: colors.surfaceContainerLow }]}>
            <SettingsItem 
              icon={Bell} 
              title="Push Notifications" 
              subtitle="Daily momentum reminders" 
              value={notifications}
              onValueChange={setNotifications}
              iconColor={colors.secondary}
            />
            <SettingsItem 
              icon={Moon} 
              title="Dark Mode" 
              subtitle="Keep the earth nocturnal" 
              value={theme === 'dark'}
              onValueChange={toggleTheme}
              isLast
              iconColor={colors.tertiary}
            />
          </View>
        </View>

        {/* Default Values Section */}
        <View style={styles.section}>
          <AnimatedSectionTitle delay={300} color={colors.primary}>DEFAULT VALUES</AnimatedSectionTitle>
          <View style={styles.pickerGrid}>
            <AnimatedPickerCard style={[styles.pickerCard, { backgroundColor: colors.surfaceContainerLow }]}>
              <View style={styles.pickerHeader}>
                <Gauge size={18} color={colors.primary} />
                <Text style={[styles.pickerTitle, { color: colors.onSurface }]}>EFFORT LEVEL</Text>
              </View>
              <View style={styles.pickerValueRow}>
                <Text style={[styles.pickerValue, { color: colors.onSurface }]}>Moderate</Text>
              </View>
              <View style={[styles.progressBar, { backgroundColor: colors.surfaceContainerHighest }]}>
                <View style={[StyleSheet.absoluteFill, { width: '60%' }]}>
                  <Svg width="100%" height="100%">
                    <Defs>
                      <SvgLinearGradient id="effortGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <Stop offset="0%" stopColor={colors.primary} />
                        <Stop offset="100%" stopColor={colors.primaryContainer} />
                      </SvgLinearGradient>
                    </Defs>
                    <Rect width="100%" height="100%" fill="url(#effortGrad)" />
                  </Svg>
                </View>
              </View>
            </AnimatedPickerCard>

            <AnimatedPickerCard style={[styles.pickerCard, { backgroundColor: colors.surfaceContainerLow }]}>
              <View style={styles.pickerHeader}>
                <Brain size={18} color={colors.secondary} />
                <Text style={[styles.pickerTitle, { color: colors.onSurface }]}>DEFAULT MOOD</Text>
              </View>
              <View style={styles.pickerValueRow}>
                <Text style={[styles.pickerValue, { color: colors.onSurface }]}>Steady</Text>
              </View>
              <View style={styles.dotsRow}>
                <View style={[styles.dot, { backgroundColor: colors.secondary }]} />
                <View style={[styles.dot, { backgroundColor: colors.secondary + '40' }]} />
                <View style={[styles.dot, { backgroundColor: colors.secondary + '40' }]} />
              </View>
            </AnimatedPickerCard>
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.dangerZone}>
          <AnimatedSignOutButton onPress={() => {}} />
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
    top: -50,
    right: -50,
    width: 300,
    height: 300,
    borderRadius: 150,
    zIndex: -1,
  },
  glowSecondary: {
    position: 'absolute',
    bottom: -50,
    left: -50,
    width: 300,
    height: 300,
    borderRadius: 150,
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
    fontSize: 42,
    fontWeight: '300',
    letterSpacing: -1,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
  },
  section: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 3,
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  profileCard: {
    borderRadius: 24,
  },
  profileCardInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 24,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '500',
  },
  profileEmail: {
    fontSize: 12,
  },
  settingsGroup: {
    borderRadius: 32,
    overflow: 'hidden',
  },
  settingsItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconWrapper: {
    width: 32,
    alignItems: 'center',
  },
  settingsItemTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  settingsItemSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  pickerGrid: {
    gap: 16,
  },
  pickerCard: {
    padding: 24,
    borderRadius: 32,
    gap: 16,
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pickerTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  pickerValueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  pickerValue: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    position: 'relative',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dangerZone: {
    marginTop: 16,
    alignItems: 'center',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  signOutText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
