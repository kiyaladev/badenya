import { useReadOnlyDemo } from '@/store/useReadOnlyDemo';
import { Alert } from '@/services/dialog.service';
import { getCapabilities, Capabilities } from '@/services/capabilities.service';
import { View, Text, ScrollView, TouchableOpacity, Switch, Linking } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/authStore';
import { useGroupStore } from '@/store/groupStore';
import { useThemeStore, ThemeMode } from '@/store/themeStore';
import { Avatar, Card, Icon, StatItem } from '@/components/ui';
import type { IconName } from '@/components/ui';
import userService from '@/services/user.service';
import pushNotificationService from '@/services/push-notification.service';
import authService from '@/services/auth.service';
import biometricService from '@/services/biometric.service';
import logger from '@/services/logger';

const THEME_OPTIONS: { mode: ThemeMode; label: string }[] = [
  { mode: 'light', label: 'Clair' },
  { mode: 'dark', label: 'Sombre' },
  { mode: 'auto', label: 'Auto' },
];

const appVersion = Constants.expoConfig?.version ?? '1.0.0';

interface MenuItemProps {
  icon: IconName;
  label: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
  isLast?: boolean;
  rightElement?: React.ReactNode;
  danger?: boolean;
  testID?: string;
}

function MenuItem({
  icon,
  label,
  subtitle,
  value,
  onPress,
  isLast,
  rightElement,
  danger,
  testID,
}: MenuItemProps) {
  const colors = useThemeStore(state => state.colors);
  // Charte : icône seule en ink-muted, sans tuile colorée.
  const content = (
    <>
      <View className="w-6 items-center mr-3">
        <Icon name={icon} size={16} color={colors.inkMuted} />
      </View>
      <View className="flex-1 pr-2">
        <Text
          className={`text-[15px] ${danger ? 'text-gray-600 dark:text-gray-300 font-medium' : 'text-gray-900 dark:text-gray-50 font-normal'}`}
        >
          {label}
        </Text>
        {subtitle && (
          <Text className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{subtitle}</Text>
        )}
      </View>
      {rightElement || (
        <>
          {value && (
            <Text className="text-sm text-gray-500 dark:text-gray-300 mr-2 tabular-nums">
              {value}
            </Text>
          )}
          {onPress && <Icon name="chevron-right" size={12} color={colors.inkSubtle} />}
        </>
      )}
    </>
  );
  const rowClass = `flex-row items-center min-h-[52px] py-3 px-4 border-gray-200 dark:border-gray-700 ${isLast ? 'border-b-0' : 'border-b'}`;

  if (!onPress) {
    return (
      <View className={rowClass} testID={testID}>
        {content}
      </View>
    );
  }
  return (
    <TouchableOpacity className={rowClass} onPress={onPress} activeOpacity={0.7} testID={testID}>
      {content}
    </TouchableOpacity>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <Text className="text-gray-600 dark:text-gray-400 text-xs font-medium mb-2 mt-6 px-1">
      {children}
    </Text>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeStore(state => state.colors);
  const switchTrack = { false: colors.border, true: colors.accent };

  const readOnly = useReadOnlyDemo();
  const { user, logout, updateProfile } = useAuthStore();
  const { groups, fetchGroups } = useGroupStore();

  useEffect(() => {
    if (groups.length === 0) fetchGroups();
  }, []);
  const { mode: themeMode, setTheme } = useThemeStore();

  const [capabilities, setCapabilities] = useState<Capabilities>({
    ai: false,
    push: false,
    email: false,
  });
  useEffect(() => {
    getCapabilities().then(setCapabilities);
  }, []);

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);

  const [biometricsAvailable, setBiometricsAvailable] = useState(false);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [biometricName, setBiometricName] = useState('Biométrie');

  useEffect(() => {
    (async () => {
      const available = await biometricService.isBiometricAvailable();
      setBiometricsAvailable(available);
      if (available) {
        const name = await biometricService.getBiometricName();
        setBiometricName(name);
        const enabled = await biometricService.isBiometricLoginEnabled();
        setBiometricsEnabled(enabled);
      }
    })();
  }, []);

  useEffect(() => {
    const preferences = user?.preferences;
    if (!preferences) return;
    setEmailNotifications(preferences.notifications?.email !== false);
    setPushNotifications(preferences.notifications?.push !== false);
    if (preferences.theme) setTheme(preferences.theme as ThemeMode);
  }, [setTheme, user?.preferences]);

  const persistPreferences = async (preferences: {
    language?: 'fr' | 'en' | 'ar';
    theme?: ThemeMode;
    notifications?: { push?: boolean; email?: boolean };
  }) => {
    const current = user?.preferences;
    await updateProfile({
      preferences: {
        ...current,
        ...preferences,
        notifications: {
          ...current?.notifications,
          ...preferences.notifications,
        },
      },
    });
  };

  const handleThemeChange = (nextMode: ThemeMode) => {
    if (nextMode === themeMode) return;
    setTheme(nextMode);
    if (readOnly) return;
    persistPreferences({ theme: nextMode }).catch(() => {
      Alert.alert('Erreur', 'Le thème local a été modifié, mais la synchronisation a échoué.');
    });
  };

  const handleEmailNotificationsToggle = (value: boolean) => {
    setEmailNotifications(value);
    persistPreferences({ notifications: { email: value } }).catch(() => {
      setEmailNotifications(!value);
      Alert.alert('Erreur', 'Impossible de sauvegarder les notifications email.');
    });
  };

  const handlePushNotificationsToggle = async (value: boolean) => {
    try {
      if (value) {
        const hasPermission = await pushNotificationService.requestNotificationPermissions();

        if (hasPermission) {
          const token = await pushNotificationService.registerForPushNotifications();
          if (!token) {
            setPushNotifications(false);
            Alert.alert(
              'Configuration requise',
              'Les notifications push seront disponibles après la configuration du projet Expo.'
            );
            return;
          }
          setPushNotifications(true);
          await persistPreferences({ notifications: { push: true } });
          Alert.alert('Succès', 'Les notifications push sont activées');
        } else {
          Alert.alert(
            'Permission refusée',
            'Veuillez activer les notifications dans les paramètres de votre appareil'
          );
        }
      } else {
        await pushNotificationService.unregisterFromPushNotifications();
        setPushNotifications(false);
        await persistPreferences({ notifications: { push: false } });
      }
    } catch (error) {
      logger.error('Profile', 'Error toggling push notifications', error);
      Alert.alert('Erreur', 'Impossible de modifier les paramètres de notification');
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      const auth = await biometricService.authenticate(
        `Activez ${biometricName} pour sécuriser votre compte`
      );
      if (auth.success) {
        setBiometricsEnabled(true);
        await biometricService.setBiometricLoginEnabled(true);
        Alert.alert('Sécurité activée', `${biometricName} a été configurée avec succès.`);
      } else {
        Alert.alert(
          'Échec de validation',
          auth.error || 'Vérification biométrique impossible ou annulée.'
        );
      }
    } else {
      setBiometricsEnabled(false);
      await biometricService.setBiometricLoginEnabled(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Déconnexion', 'Êtes-vous sûr de vouloir vous déconnecter?', [
      {
        text: 'Annuler',
        style: 'cancel',
      },
      {
        text: 'Déconnexion',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Supprimer le compte',
      'Cette action est irréversible. Toutes vos données seront supprimées.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await authService.deleteAccount();
              router.replace('/(auth)/login');
            } catch (error) {
              logger.error('Profile', 'Error deleting account', error);
              Alert.alert('Erreur', 'Impossible de supprimer le compte. Veuillez réessayer.');
            }
          },
        },
      ]
    );
  };

  const openExternalPage = async (url: string, title: string) => {
    try {
      if (await Linking.canOpenURL(url)) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Lien indisponible', `Impossible d'ouvrir ${title.toLowerCase()}.`);
      }
    } catch {
      Alert.alert('Erreur', `Impossible d'ouvrir ${title.toLowerCase()}.`);
    }
  };

  // User stats
  const totalGroups = groups.length;
  const [totalContributions, setTotalContributions] = useState(0);
  const [totalVotes, setTotalVotes] = useState(0);

  useEffect(() => {
    let mounted = true;
    userService.getUserStats().then(stats => {
      if (mounted) {
        setTotalContributions(stats.totalContributions);
        setTotalVotes(stats.totalVotes);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const fullName = user?.fullName || 'Utilisateur';
  // En-tête sobre (plus de dégradé) : seul le retrait du haut dépend de la zone sûre.
  const headerStyle = {
    paddingTop: insets.top + 24,
    paddingBottom: 24,
    alignItems: 'center' as const,
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 dark:bg-gray-950" showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View
        style={headerStyle}
        className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700"
      >
        <Avatar name={fullName} imageUrl={user?.avatar?.url} size="xl" />
        <Text
          accessibilityRole="header"
          className="text-gray-900 dark:text-gray-50 text-xl font-semibold mt-4"
        >
          {fullName}
        </Text>
        <Text className="text-gray-600 dark:text-gray-300 text-sm mt-1">
          {user?.email || 'utilisateur@email.com'}
        </Text>
        {!readOnly && (
          <TouchableOpacity
            className="mt-4 px-5 py-2.5 rounded-control border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 active:bg-gray-50"
            onPress={() => router.push('/(screens)/edit-profile')}
            activeOpacity={0.8}
          >
            <Text className="text-gray-900 dark:text-gray-100 text-sm font-semibold">
              Modifier le profil
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Profile Stats */}
      <View className="mx-5 mt-5">
        <Card padding="md">
          <View className="flex-row justify-around">
            <StatItem label="Groupes" value={totalGroups} />
            <View className="w-px bg-gray-200 dark:bg-gray-700" />
            <StatItem label="Cotisations" value={totalContributions} />
            <View className="w-px bg-gray-200 dark:bg-gray-700" />
            <StatItem label="Votes" value={totalVotes} />
          </View>
        </Card>
      </View>

      <View className="px-5 pb-4">
        {!readOnly && (
          <>
            <SectionTitle>Compte</SectionTitle>
            <Card padding="none">
              <MenuItem
                icon="lock"
                label="Changer le mot de passe"
                onPress={() => router.push('/(screens)/change-password')}
                isLast
              />
            </Card>
          </>
        )}
        <SectionTitle>Préférences</SectionTitle>
        <Card padding="none">
          <MenuItem
            icon="bell"
            label="Notifications"
            subtitle={capabilities.push ? undefined : 'Indisponible pour le moment'}
            rightElement={
              <Switch
                testID="push-notifications-switch"
                value={capabilities.push && pushNotifications}
                disabled={readOnly || !capabilities.push}
                onValueChange={handlePushNotificationsToggle}
                trackColor={switchTrack}
                thumbColor={colors.onAccent}
              />
            }
          />
          {capabilities.email && (
            <MenuItem
              icon="envelope"
              label="Notifications email"
              rightElement={
                <Switch
                  testID="email-notifications-switch"
                  disabled={readOnly}
                  value={emailNotifications}
                  onValueChange={handleEmailNotificationsToggle}
                  trackColor={switchTrack}
                  thumbColor={colors.onAccent}
                />
              }
            />
          )}
          <MenuItem
            icon="moon-o"
            label="Thème"
            rightElement={
              <View className="flex-row rounded-control bg-gray-100 dark:bg-gray-700 p-0.5">
                {THEME_OPTIONS.map(option => {
                  const selected = option.mode === themeMode;
                  return (
                    <TouchableOpacity
                      key={option.mode}
                      testID={`theme-${option.mode}`}
                      className={`px-2.5 py-1 rounded-control ${selected ? 'bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700' : ''}`}
                      onPress={() => handleThemeChange(option.mode)}
                      accessibilityState={{ selected }}
                    >
                      <Text
                        className={`text-xs ${selected ? 'text-gray-900 dark:text-gray-50 font-semibold' : 'text-gray-500 dark:text-gray-400'}`}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            }
          />
          <MenuItem
            icon="shield"
            label={biometricName}
            subtitle={
              biometricsAvailable
                ? 'Connexion sécurisée par empreinte ou reconnaissance faciale'
                : 'Non supporté sur cet appareil'
            }
            isLast
            rightElement={
              <Switch
                testID="biometric-switch"
                value={biometricsEnabled}
                disabled={readOnly || !biometricsAvailable}
                onValueChange={handleBiometricToggle}
                trackColor={switchTrack}
                thumbColor={colors.onAccent}
              />
            }
          />
        </Card>

        <SectionTitle>À propos</SectionTitle>
        <Card padding="none">
          <MenuItem
            icon="file-text-o"
            label="Conditions d'utilisation"
            onPress={() =>
              openExternalPage(
                process.env.EXPO_PUBLIC_TERMS_URL || 'https://badenya.naimba.com/terms',
                "les conditions d'utilisation"
              )
            }
          />
          <MenuItem
            icon="shield"
            label="Politique de confidentialité"
            onPress={() =>
              openExternalPage(
                process.env.EXPO_PUBLIC_PRIVACY_URL || 'https://badenya.naimba.com/privacy',
                'la politique de confidentialité'
              )
            }
          />
          <MenuItem
            icon="question-circle"
            label="Aide & Support"
            onPress={() =>
              openExternalPage(
                process.env.EXPO_PUBLIC_SUPPORT_URL || 'mailto:support@badenya.app',
                'le support'
              )
            }
          />
          <MenuItem icon="info-circle" label="Version" value={appVersion} isLast />
        </Card>

        <View className="mt-6">
          <Card padding="none">
            <MenuItem icon="sign-out" label="Déconnexion" onPress={handleLogout} danger />
            {!readOnly && (
              <MenuItem
                icon="trash"
                label="Supprimer mon compte"
                onPress={handleDeleteAccount}
                isLast
                danger
              />
            )}
          </Card>
        </View>
      </View>
    </ScrollView>
  );
}
