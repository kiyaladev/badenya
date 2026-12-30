import AsyncStorage from '@react-native-async-storage/async-storage';
import { ONBOARDING_SEEN_KEY } from './splash';
import { View, Text, TouchableOpacity, ScrollView, ViewStyle } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/ui';
import { useThemeStore } from '@/store/themeStore';

const onboardingData = [
  {
    title: 'Épargne Ensemble',
    description: "Créez et gérez vos tontines et groupes d'épargne facilement avec vos proches",
    icon: 'bank' as IconName,
  },
  {
    title: 'Décisions Transparentes',
    description: 'Votez démocratiquement sur toutes les dépenses et décisions du groupe',
    icon: 'check-square-o' as IconName,
  },
  {
    title: 'Suivi en Temps Réel',
    description: "Suivez vos cotisations et l'évolution de votre épargne à tout moment",
    icon: 'line-chart' as IconName,
  },
];

export default function OnboardingScreen() {
  const [currentPage, setCurrentPage] = useState(0);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeStore(state => state.colors);

  const finishOnboarding = () => {
    AsyncStorage.setItem(ONBOARDING_SEEN_KEY, '1').catch(() => undefined);
    router.replace('/(auth)/login');
  };

  const handleNext = () => {
    if (currentPage < onboardingData.length - 1) {
      setCurrentPage(currentPage + 1);
    } else {
      finishOnboarding();
    }
  };

  const handleSkip = finishOnboarding;

  const currentSlide = onboardingData[currentPage];
  const isLast = currentPage === onboardingData.length - 1;

  return (
    <View className="flex-1 bg-white dark:bg-gray-950">
      <ScrollView contentContainerClassName="grow">
        {/* Skip Button */}
        <View className="px-6 items-end" style={{ paddingTop: insets.top + 16 }}>
          <TouchableOpacity onPress={handleSkip} className="px-3 py-2">
            <Text className="text-gray-600 dark:text-gray-300 text-sm font-medium">Passer</Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="flex-1 justify-center items-center px-8">
          {/* Icon : seule, sans tuile de fond (charte) */}
          <View className="items-center justify-center mb-10">
            <Icon name={currentSlide.icon} size={56} color={colors.inkMuted} />
          </View>

          {/* Title */}
          <Text className="text-[32px] font-semibold text-gray-900 dark:text-gray-100 text-center mb-4">
            {currentSlide.title}
          </Text>

          {/* Description */}
          <Text className="text-base text-gray-600 dark:text-gray-300 text-center leading-6 px-4">
            {currentSlide.description}
          </Text>
        </View>

        {/* Bottom Section */}
        <View className="px-6 pt-8" style={{ paddingBottom: insets.bottom + 32 }}>
          {/* Pagination dots */}
          <View className="flex-row justify-center mb-8">
            {onboardingData.map((_, index) => {
              const dotStyle: ViewStyle = {
                width: index === currentPage ? 24 : 8,
                backgroundColor: index === currentPage ? colors.accent : colors.border,
              };

              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => setCurrentPage(index)}
                  className="h-2 rounded-full mx-1"
                  style={dotStyle}
                />
              );
            })}
          </View>

          {/* Next Button */}
          <TouchableOpacity
            onPress={handleNext}
            activeOpacity={0.8}
            className="py-4 rounded-control flex-row items-center justify-center bg-primary-600 active:bg-primary-700"
          >
            <Text className="text-white text-base font-semibold mr-2">
              {isLast ? 'Commencer' : 'Suivant'}
            </Text>
            <Icon name={isLast ? 'check' : 'arrow-right'} size={16} color={colors.onAccent} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
