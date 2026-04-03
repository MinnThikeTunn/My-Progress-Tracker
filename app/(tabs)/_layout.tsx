import React from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform, Text } from 'react-native';
import { Flower, FileText, History, Settings } from 'lucide-react-native';

import Colors from '@/constants/Colors';
import { useThemeStore } from '@/hooks/useThemeStore';

export default function TabLayout() {
  const { theme } = useThemeStore();
  const colors = Colors[theme ?? 'dark'];

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: colors.background,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          height: 84,
          paddingBottom: 20,
          paddingTop: 12,
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -10 },
          shadowOpacity: 0.2,
          shadowRadius: 20,
        },
        tabBarLabelStyle: {
          fontFamily: Platform.OS === 'ios' ? 'Manrope' : 'sans-serif',
          fontSize: 10,
          fontWeight: '600',
          letterSpacing: 1,
          textTransform: 'uppercase',
          marginTop: 4,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? [styles.activeTabIcon, { backgroundColor: colors.primary }] : null}>
              <Flower size={focused ? 24 : 28} color={focused ? colors.background : color} fill={focused ? colors.background : 'none'} />
            </View>
          ),
          tabBarLabel: ({ color, focused }) => (
            <Text style={[styles.tabLabel, { color: focused ? colors.primary : color }]}>Home</Text>
          )
        }}
      />
      <Tabs.Screen
        name="daily-log"
        options={{
          title: 'Log',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? [styles.activeTabIcon, { backgroundColor: colors.primary }] : null}>
              <FileText size={focused ? 24 : 28} color={focused ? colors.background : color} />
            </View>
          ),
          tabBarLabel: ({ color, focused }) => (
            <Text style={[styles.tabLabel, { color: focused ? colors.primary : color }]}>Log</Text>
          )
        }}
      />
      <Tabs.Screen
        name="history-timeline"
        options={{
          title: 'History',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? [styles.activeTabIcon, { backgroundColor: colors.primary }] : null}>
              <History size={focused ? 24 : 28} color={focused ? colors.background : color} />
            </View>
          ),
          tabBarLabel: ({ color, focused }) => (
            <Text style={[styles.tabLabel, { color: focused ? colors.primary : color }]}>History</Text>
          )
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, focused }) => (
            <View style={focused ? [styles.activeTabIcon, { backgroundColor: colors.primary }] : null}>
              <Settings size={focused ? 24 : 28} color={focused ? colors.background : color} fill={focused ? colors.background : 'none'} />
            </View>
          ),
          tabBarLabel: ({ color, focused }) => (
            <Text style={[styles.tabLabel, { color: focused ? colors.primary : color }]}>Settings</Text>
          )
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  activeTabIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#4edea3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 4,
    textAlign: 'center',
  }
});
