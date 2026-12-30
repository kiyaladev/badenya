import { Alert } from '@/services/dialog.service';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import authService from '@/services/auth.service';
import { getErrorMessage } from '@/utils/errorHandler';
import { Button, Input, Icon } from '@/components/ui';
import { useThemeStore } from '@/store/themeStore';

// Shared NativeWind classes for the auth form screens (also used by reset-password).
export const authForm = {
  success: 'flex-1 w-full max-w-[560px] self-center bg-white dark:bg-gray-950 px-6 justify-center items-center',
  successIcon: 'items-center justify-center mb-6',
  successTitle: 'text-2xl font-semibold text-gray-900 dark:text-gray-50 mb-2.5',
  successText: 'text-[15px] text-gray-600 dark:text-gray-300 text-center mb-8 leading-[22px]',
  keyboard: 'flex-1',
  scroll: 'bg-white dark:bg-gray-950',
  backButton: 'flex-row items-center self-start py-2 pr-3 mb-6',
  backText: 'text-gray-600 dark:text-gray-300 text-sm font-medium',
  headerContent: 'items-start',
  logo: 'mb-6',
  title: 'text-gray-900 dark:text-gray-100 text-2xl font-semibold mb-1',
  subtitle: 'text-gray-600 dark:text-gray-300 text-base',
  formCard: 'flex-1 w-full max-w-[560px] self-center bg-white dark:bg-gray-950 px-6 pt-2',
  description: 'text-sm text-gray-600 dark:text-gray-300 mb-5 leading-5',
  submitButton: 'mt-2 mb-6',
  footer: 'items-center',
  footerText: 'text-primary-600 dark:text-primary-400 text-sm font-semibold py-2',
};

// En-tête sobre (plus de dégradé) : seul le retrait du haut dépend de la zone sûre.
export const authHeaderStyle = (top: number) => ({
  paddingTop: top + 20,
  paddingBottom: 28,
  paddingHorizontal: 24,
  width: '100%' as const,
  maxWidth: 560,
  alignSelf: 'center' as const,
});

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeStore(state => state.colors);

  const validateEmail = () => {
    if (!email) {
      setError('Email requis');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Email invalide');
      return false;
    }
    setError('');
    return true;
  };

  const handleResetPassword = async () => {
    Keyboard.dismiss();
    if (!validateEmail()) {
      return;
    }

    setIsLoading(true);
    try {
      await authService.forgotPassword(email.trim());
      setEmailSent(true);
    } catch (err: unknown) {
      Alert.alert(
        'Erreur',
        getErrorMessage(err, 'Une erreur est survenue. Veuillez réessayer.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (emailSent) {
    return (
      <View className={authForm.success}>
        <View className={authForm.successIcon}>
          <Icon name="envelope-open" size={40} color={colors.inkMuted} />
        </View>
        <Text accessibilityRole="header" className={authForm.successTitle}>
          Demande prise en compte
        </Text>
        <Text className={authForm.successText}>
          Si un compte correspond, votre demande a été prise en compte. Si aucun email n’arrive,
          réessayez plus tard.
        </Text>
        <Button title="Retour à la connexion" onPress={() => router.back()} fullWidth size="lg" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className={authForm.keyboard}
    >
      <ScrollView
        contentContainerClassName="grow"
        className={authForm.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={authHeaderStyle(insets.top)}>
          <TouchableOpacity onPress={() => router.back()} className={authForm.backButton}>
            <View className="mr-1.5">
              <Icon name="arrow-left" size={14} color={colors.inkMuted} />
            </View>
            <Text className={authForm.backText}>Retour</Text>
          </TouchableOpacity>

          <View className={authForm.headerContent}>
            <View className={authForm.logo}>
              <Icon name="key" size={28} color={colors.accent} />
            </View>
            <Text accessibilityRole="header" className={authForm.title}>
              Mot de passe oublié ?
            </Text>
            <Text className={authForm.subtitle}>Recevez un lien de réinitialisation sécurisé</Text>
          </View>
        </View>

        {/* Form Card */}
        <View className={authForm.formCard}>
          <Text className={authForm.description}>
            Entrez l'adresse email associée à votre compte Badenya pour recevoir les instructions de
            réinitialisation.
          </Text>

          <Input
            label="Adresse email"
            value={email}
            onChangeText={text => {
              setEmail(text);
              setError('');
            }}
            placeholder="exemple@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            error={error}
            leftIcon={<Icon name="envelope" size={18} color={colors.inkMuted} />}
          />

          <View className={authForm.submitButton}>
            <Button
              title="Envoyer le lien"
              onPress={handleResetPassword}
              loading={isLoading}
              fullWidth
              size="lg"
              iconName="paper-plane"
              iconPosition="right"
            />
          </View>

          <View className={authForm.footer}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text className={authForm.footerText}>Retour à la connexion</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
