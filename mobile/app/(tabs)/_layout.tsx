import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AuthGate from '@/components/AuthGate';
import { useThemeStore } from '@/store/themeStore';
import React from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';

import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { Icon, type IconName } from '@/components/ui';

export { ErrorBoundary } from 'expo-router';

const styles = StyleSheet.create({
  tabIcon: {
    alignItems: 'center',
  },
  icon: {
    marginBottom: 2,
  },
});

// You can explore the built-in icon families and icons on the web at https://icons.expo.fyi/
function TabBarIcon(props: { name: IconName; color: string }) {
  return (
    <View style={styles.tabIcon}>
      <Icon size={22} style={styles.icon} name={props.name} color={props.color} />
    </View>
  );
}

export default function TabLayout() {
  const bottom = Math.max(8, useSafeAreaInsets().bottom);
  const colors = useThemeStore(state => state.colors);
  return (
    <AuthGate>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.inkMuted,
          headerShown: useClientOnlyValue(false, true),
          tabBarStyle: {
            backgroundColor: colors.card,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            paddingTop: 6,
            paddingBottom: bottom,
            height: 64 + bottom,
            // Charte : bordure 1 px, pas d'ombre.
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            lineHeight: 16,
            fontWeight: '500',
            marginTop: 2,
          },
          headerStyle: {
            backgroundColor: colors.card,
            shadowColor: 'transparent',
            elevation: 0,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          },
          headerTitleStyle: {
            fontWeight: '600',
            fontSize: 18,
            color: colors.text,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Accueil',
            headerShown: false,
            tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} />,
          }}
        />
        <Tabs.Screen
          name="groups"
          options={{
            title: 'Groupes',
            headerShown: false,
            tabBarIcon: ({ color }) => <TabBarIcon name="users" color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profil',
            headerShown: false,
            tabBarIcon: ({ color }) => <TabBarIcon name="user" color={color} />,
          }}
        />
      </Tabs>
    </AuthGate>
  );
}
