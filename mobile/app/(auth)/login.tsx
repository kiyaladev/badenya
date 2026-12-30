import { getErrorMessage } from '@/utils/errorHandler';
import { Alert } from '@/services/dialog.service';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Keyboard,
  useWindowDimensions,
  StyleSheet,
} from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { type DemoAccount, loadDemoAccounts } from '@/services/demo';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Icon, Input } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';

const styles = StyleSheet.create({
  form: { width: '100%', maxWidth: 540, alignSelf: 'center', alignItems: 'flex-start' },
  wide: { maxWidth: 1024, flexDirection: 'row' },
  column: { width: '100%' },
  half: { width: '50%' },
  profiles: { paddingHorizontal: 24, paddingBottom: 36 },
  guidance: { lineHeight: 21, marginBottom: 16 },
  account: { padding: 14, marginBottom: 10, borderWidth: 1, borderRadius: 8 },
  identity: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { fontWeight: '600', fontSize: 16, flexShrink: 1 },
  role: { marginBottom: 6 },
  details: { lineHeight: 20 },
  password: { fontWeight: '600' },
});

const tw = {
  keyboard: 'flex-1',
  scroll: 'bg-white dark:bg-gray-950',
  headerContent: 'items-start',
  logo: 'mb-6',
  title: 'text-gray-900 dark:text-gray-100 text-2xl font-semibold mb-1',
  subtitle: 'text-gray-600 dark:text-gray-300 text-base',
  formCard: 'flex-1 bg-white dark:bg-gray-950 px-6 pt-2',
  forgotButton: 'self-end mb-6 -mt-2 py-2',
  forgotText: 'text-primary-600 dark:text-primary-400 text-sm font-medium',
  button: 'mb-6',
  divider: 'flex-row items-center mb-6',
  dividerLine: 'flex-1 h-px bg-gray-200 dark:bg-gray-700',
  dividerText: 'px-4 text-gray-500 dark:text-gray-400 text-[13px]',
  register: 'flex-row justify-center items-center',
  registerPrompt: 'text-gray-600 dark:text-gray-300 text-[15px]',
  registerLink: 'text-primary-600 dark:text-primary-400 text-[15px] font-semibold py-2',
  bottomSpacing: 'h-10',
};

export default function LoginScreen() {
  const [profiles, setProfiles] = useState<DemoAccount[]>([]);
  const scroll = useRef<ScrollView>(null);
  const { width } = useWindowDimensions();
  const wide = width >= 820 && profiles.length > 0;
  useEffect(() => {
    const controller = new AbortController();
    loadDemoAccounts(controller.signal)
      .then(items => {
        if (!controller.signal.aborted) setProfiles(items);
      })
      .catch(() => {
        /* La connexion reste disponible sans démonstration. */
      });
    return () => controller.abort();
  }, []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeStore(state => state.colors);
  // En-tête sobre (plus de dégradé) : seul le retrait du haut dépend de la zone sûre.
  const headerStyle = { paddingTop: insets.top + 48, paddingBottom: 32, paddingHorizontal: 24 };

  const { login, isLoading, clearError } = useAuthStore();

  const selectDemo = (account: DemoAccount) => {
    clearError();
    setErrors({ email: '', password: '' });
    setEmail(account.email);
    setPassword(account.password);
    if (!wide) scroll.current?.scrollTo({ y: 0, animated: true });
  };

  const validateForm = () => {
    let valid = true;
    const newErrors = { email: '', password: '' };

    if (!email) {
      newErrors.email = 'Email requis';
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Email invalide';
      valid = false;
    }

    if (!password) {
      newErrors.password = 'Mot de passe requis';
      valid = false;
    } else if (password.length < 8) {
      newErrors.password = 'Minimum 8 caractères';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = async () => {
    Keyboard.dismiss();
    clearError();

    if (!validateForm()) {
      return;
    }

    try {
      await login({ email, password });
      router.replace('/(tabs)');
    } catch (err: unknown) {
      const message = getErrorMessage(err);
      Alert.alert('Erreur de connexion', message || 'Email ou mot de passe incorrect');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className={tw.keyboard}
    >
      <ScrollView
        ref={scroll}
        contentContainerClassName="grow"
        className={tw.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.form, wide && styles.wide]}>
          <View style={wide ? styles.half : styles.column}>
            {/* Header */}
            <View style={headerStyle}>
              <View className={tw.headerContent}>
                <View className={tw.logo}>
                  <Icon name="users" size={28} color={colors.accent} />
                </View>
                <Text accessibilityRole="header" className={tw.title}>
                  Bienvenue
                </Text>
                <Text className={tw.subtitle}>Connectez-vous à votre compte</Text>
              </View>
            </View>

            {/* Form Card */}
            <View className={tw.formCard}>
              {/* Form */}
              <Input
                label="Email"
                accessibilityLabel="Email"
                value={email}
                onChangeText={text => {
                  setEmail(text);
                  setErrors({ ...errors, email: '' });
                }}
                placeholder="exemple@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
                leftIcon={<Icon name="envelope" size={18} color={colors.inkMuted} />}
              />

              <Input
                label="Mot de passe"
                accessibilityLabel="Mot de passe"
                value={password}
                onChangeText={text => {
                  setPassword(text);
                  setErrors({ ...errors, password: '' });
                }}
                placeholder="••••••••"
                secureTextEntry={!showPassword}
                error={errors.password}
                leftIcon={<Icon name="lock" size={20} color={colors.inkMuted} />}
                rightIcon={
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Icon
                      name={showPassword ? 'eye-slash' : 'eye'}
                      size={18}
                      color={colors.inkMuted}
                    />
                  </TouchableOpacity>
                }
              />

              {/* Forgot Password */}
              <TouchableOpacity
                onPress={() => router.push('/(auth)/forgot-password')}
                className={tw.forgotButton}
              >
                <Text className={tw.forgotText}>Mot de passe oublié ?</Text>
              </TouchableOpacity>

              {/* Login Button */}
              <View className={tw.button}>
                <Button
                  title="Se connecter"
                  onPress={handleLogin}
                  loading={isLoading}
                  fullWidth
                  size="lg"
                  iconName="sign-in"
                  iconPosition="right"
                />
              </View>

              {/* Divider */}
              <View className={tw.divider}>
                <View className={tw.dividerLine} />
                <Text className={tw.dividerText}>ou</Text>
                <View className={tw.dividerLine} />
              </View>

              {/* Register Link */}
              <View className={tw.register}>
                <Text className={tw.registerPrompt}>Pas encore de compte ? </Text>
                <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                  <Text className={tw.registerLink}>S'inscrire</Text>
                </TouchableOpacity>
              </View>

              {/* Bottom spacing */}
              <View className={tw.bottomSpacing} />
            </View>
          </View>
          {profiles.length > 0 && (
            <View
              style={[
                styles.profiles,
                wide ? styles.half : styles.column,
                wide && { paddingTop: headerStyle.paddingTop },
              ]}
            >
              <Text accessibilityRole="header" className={tw.title}>
                Comptes de démonstration
              </Text>
              <Text style={[styles.guidance, { color: colors.inkMuted }]}>
                Choisissez un profil pour remplir le formulaire. Données fictives en lecture seule.
              </Text>
              {profiles.map(account => {
                const selected = email === account.email && password === account.password;
                return (
                  <TouchableOpacity
                    key={account.email}
                    accessibilityRole="button"
                    accessibilityState={{ selected, disabled: isLoading }}
                    disabled={isLoading}
                    onPress={() => selectDemo(account)}
                    style={[
                      styles.account,
                      {
                        backgroundColor: selected ? colors.accentWeak : colors.card,
                        borderColor: selected ? colors.accent : colors.border,
                      },
                    ]}
                  >
                    <View style={styles.identity}>
                      <Text style={[styles.name, { color: colors.text }]}>{account.fullName}</Text>
                      <Icon
                        name={selected ? 'check' : 'arrow-right'}
                        size={15}
                        color={colors.accent}
                      />
                    </View>
                    <Text style={[styles.role, { color: colors.inkMuted }]}>{account.role}</Text>
                    <Text style={[styles.details, { color: colors.text }]}>{account.email}</Text>
                    <Text style={[styles.details, { color: colors.inkMuted }]}>
                      Mot de passe{' '}
                      <Text style={[styles.password, { color: colors.text }]}>
                        {account.password}
                      </Text>
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
