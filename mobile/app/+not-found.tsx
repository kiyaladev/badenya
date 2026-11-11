import { Stack, useRouter } from 'expo-router';
import { View, Text, TouchableOpacity } from 'react-native';
import { Icon } from '@/components/ui';
import { useThemeStore } from '@/store/themeStore';

export default function NotFoundScreen() {
  const router = useRouter();
  const colors = useThemeStore(state => state.colors);

  return (
    <>
      <Stack.Screen options={{ title: 'Page introuvable', headerShown: true }} />
      <View className="flex-1 items-center justify-center p-6 bg-gray-50 dark:bg-gray-950">
        <View className="items-center justify-center mb-5">
          <Icon name="compass" size={48} color={colors.inkMuted} />
        </View>

        <Text className="text-[22px] font-semibold text-gray-900 dark:text-gray-50 mb-2">
          Page introuvable
        </Text>
        <Text className="text-[15px] text-gray-600 dark:text-gray-300 text-center mb-7 leading-[22px] px-4">
          L'écran que vous recherchez n'existe pas ou a été déplacé.
        </Text>

        <TouchableOpacity
          className="flex-row items-center justify-center bg-primary-600 active:bg-primary-700 py-3.5 px-6 rounded-control"
          onPress={() => router.replace('/(tabs)')}
          activeOpacity={0.8}
        >
          <View className="mr-2">
            <Icon name="home" size={18} color={colors.onAccent} />
          </View>
          <Text className="text-white text-base font-semibold">Retour à l'accueil</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}
