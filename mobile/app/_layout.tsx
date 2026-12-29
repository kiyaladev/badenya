import { notificationRoute } from '@/utils/notificationRoute';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { AppState, View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import 'react-native-reanimated';
import '../global.css';
import type { EventSubscription } from 'expo-modules-core';

import { useColorScheme as useSystemColorScheme } from '@/components/useColorScheme';
import { useColorScheme as useNativeWindColorScheme } from 'nativewind';
import { Icon } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { useOfflineStore } from '@/store/offlineStore';
import { useThemeStore } from '@/store/themeStore';
import { useGroupStore } from '@/store/groupStore';
import { useNotificationStore } from '@/store/notificationStore';
import pushNotificationService from '@/services/push-notification.service';
import offlineService from '@/services/offline.service';
import logger from '@/services/logger';
import { validateEnv } from '@/utils/validateEnv';

validateEnv();

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(auth)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  syncBanner: {
    paddingBottom: 6,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  bannerIcon: {
    marginRight: 8,
  },
  bannerText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const systemColorScheme = useSystemColorScheme();
  const { mode: themeMode, setTheme, colors } = useThemeStore();
  const { setColorScheme } = useNativeWindColorScheme();
  const colorScheme = themeMode === 'auto' ? systemColorScheme : themeMode;
  const router = useRouter();
  const { isAuthenticated, checkAuth, user } = useAuthStore();
  const insets = useSafeAreaInsets();
  const { isConnected, setConnected } = useOfflineStore();
  const offlineBannerStyle: ViewStyle = {
    ...styles.syncBanner,
    paddingTop: insets.top + 4,
    // Charte : fond d'état faible + texte d'état (lisible, pas de jaune plein).
    backgroundColor: colors.warningWeak,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  };
  const bannerTextStyle = { ...styles.bannerText, color: colors.warning };
  // Mode « auto » résolu ici : avec darkMode « class », NativeWind ne suit pas « system » sur le web,
  // et les classes dark: divergeaient des couleurs du thème (themeStore).
  useEffect(() => {
    setColorScheme(themeMode === 'auto' ? systemColorScheme : themeMode);
  }, [setColorScheme, themeMode, systemColorScheme]);

  const notificationListener = useRef<EventSubscription | null>(null);
  const responseListener = useRef<EventSubscription | null>(null);

  useEffect(() => {
    const preference = user?.preferences?.theme;
    if (preference) setTheme(preference);
  }, [user?.preferences?.theme, setTheme]);

  // Monitor network connectivity
  useEffect(() => {
    const unsubscribe = offlineService.onConnectivityChange(connected => {
      setConnected(connected);
      logger.info('Layout', `Network ${connected ? 'online' : 'offline'}`);
    });
    return unsubscribe;
  }, [setConnected]);

  // Check auth status when app returns to foreground and refresh shared data.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active' && isAuthenticated) {
        checkAuth().catch(() => {
          // Token expired or invalid — user will be logged out by checkAuth
        });
        void useGroupStore.getState().fetchGroups({ silent: true });
        void useNotificationStore.getState().fetchNotifications();
      }
    });
    return () => subscription.remove();
  }, [isAuthenticated, checkAuth, user]);

  // Keep notifications, balances and members fresh without a manual reload.
  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setInterval(() => {
      void useNotificationStore.getState().fetchNotifications();
      void useGroupStore.getState().fetchGroups({ silent: true });
    }, 30000);
    return () => clearInterval(timer);
  }, [isAuthenticated]);

  useEffect(() => {
    // Register for push notifications when user is authenticated
    if (isAuthenticated && user?.preferences?.notifications?.push !== false) {
      pushNotificationService
        .registerForPushNotifications()
        .catch(err => logger.error('Layout', 'Failed to register push notifications', err));
    }

    // Setup notification listeners
    notificationListener.current = pushNotificationService.addNotificationReceivedListener(
      () => {
        // A push arrived while the app is open: refresh the in-app list immediately.
        void useNotificationStore.getState().fetchNotifications();
      }
    );

    responseListener.current = pushNotificationService.addNotificationResponseListener(response => {
      // Notification tapped by user
      void useNotificationStore.getState().fetchNotifications();

      // Navigate to relevant screen based on notification data
      const data = response.notification.request.content.data;

      const target = notificationRoute(data);
      if (target) router.push(target as Parameters<typeof router.push>[0]);
    });

    // Cleanup listeners on unmount
    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [isAuthenticated, user?.preferences?.notifications?.push]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View style={styles.root}>
        {!isConnected && (
          <View style={offlineBannerStyle}>
            <Icon
              name="exclamation-triangle"
              size={14}
              color={colors.warning}
              style={styles.bannerIcon}
            />
            <Text style={bannerTextStyle}>
              Mode hors-ligne — Consultation des données enregistrées ; une connexion est nécessaire
              pour modifier
            </Text>
          </View>
        )}
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(screens)" />
        </Stack>
      </View>
    </ThemeProvider>
  );
}
