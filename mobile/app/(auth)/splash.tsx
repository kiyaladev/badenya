import { View, Text, ActivityIndicator } from 'react-native';
import { useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import logger from '@/services/logger';

export const ONBOARDING_SEEN_KEY = '@badenya_onboarding_seen';

export default function SplashScreen() {
  const router = useRouter();
  const { checkAuth } = useAuthStore();
  const accent = useThemeStore(state => state.colors.accent);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const initializeApp = async () => {
        try {
          await checkAuth();
          if (!active) return;
          if (useAuthStore.getState().isAuthenticated) {
            router.replace('/(tabs)');
            return;
          }
          const seen = await AsyncStorage.getItem(ONBOARDING_SEEN_KEY);
          if (!active) return;
          router.replace(seen ? '/(auth)/login' : '/(auth)/onboarding');
        } catch (error) {
          if (!active) return;
          logger.error('Splash', 'Error initializing app', error);
          router.replace('/(auth)/onboarding');
        }
      };
      initializeApp();
      return () => {
        active = false;
      };
    }, [checkAuth, router])
  );

  return (
    <View className="flex-1 items-center justify-center bg-white dark:bg-gray-950">
      <Text className="text-[32px] font-semibold text-gray-900 dark:text-gray-100 mb-2">
        Badenya
      </Text>
      <Text className="text-base text-gray-600 dark:text-gray-300 mb-8">Épargne Collaborative</Text>
      <ActivityIndicator size="large" color={accent} />
    </View>
  );
}
