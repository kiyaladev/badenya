import { Alert } from '@/services/dialog.service';
import { getErrorMessage } from '@/utils/errorHandler';
import { View, Text, ScrollView, Keyboard, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Button, Icon, Input } from '@/components/ui';
import authService from '@/services/auth.service';
import { useThemeStore } from '@/store/themeStore';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const colors = useThemeStore(state => state.colors);

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.currentPassword.trim()) {
      newErrors.currentPassword = 'Le mot de passe actuel est requis';
    }

    if (!formData.newPassword.trim()) {
      newErrors.newPassword = 'Le nouveau mot de passe est requis';
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'Le mot de passe doit contenir au moins 8 caractères';
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = 'Veuillez confirmer le mot de passe';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }

    if (formData.currentPassword === formData.newPassword) {
      newErrors.newPassword = "Le nouveau mot de passe doit être différent de l'ancien";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    Keyboard.dismiss();
    if (!validateForm()) {
      Alert.alert('Erreur', 'Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    try {
      setLoading(true);

      // Call backend API to change password
      await authService.changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });

      Alert.alert('Succès', 'Votre mot de passe a été modifié avec succès', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (err: unknown) {
      Alert.alert('Erreur', getErrorMessage(err, 'Impossible de changer le mot de passe'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <View className="px-6 py-6">
        {/* Header */}
        <View className="mb-6">
          <Text
            accessibilityRole="header"
            className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2"
          >
            Changer le mot de passe
          </Text>
          <Text className="text-gray-600 dark:text-gray-300">
            Pour votre sécurité, choisissez un mot de passe fort
          </Text>
        </View>

        {/* Security Tips */}
        <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 rounded-control mb-6">
          <View className="flex-row items-center mb-2">
            <Icon name="lightbulb-o" size={16} color={colors.inkMuted} />
            <Text className="text-gray-900 dark:text-gray-100 text-sm font-semibold ml-2">
              Conseils de sécurité
            </Text>
          </View>
          <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">
            • Au moins 8 caractères
          </Text>
          <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">
            • Mélange de lettres majuscules et minuscules
          </Text>
          <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">
            • Inclure des chiffres et des caractères spéciaux
          </Text>
          <Text className="text-gray-600 dark:text-gray-300 text-sm">
            • Ne pas utiliser de mots de passe évidents
          </Text>
        </View>

        {/* Form */}
        <View className="mb-4">
          <Input
            label="Mot de passe actuel *"
            value={formData.currentPassword}
            onChangeText={text => setFormData({ ...formData, currentPassword: text })}
            placeholder="Entrez votre mot de passe actuel"
            error={errors.currentPassword}
            secureTextEntry={!showCurrentPassword}
            autoCapitalize="none"
            leftIcon={<Icon name="lock" size={18} color={colors.inkMuted} />}
            rightIcon={
              <TouchableOpacity
                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Icon
                  name={showCurrentPassword ? 'eye-slash' : 'eye'}
                  size={18}
                  color={colors.inkMuted}
                />
              </TouchableOpacity>
            }
          />
        </View>

        <View className="mb-4">
          <Input
            label="Nouveau mot de passe *"
            value={formData.newPassword}
            onChangeText={text => setFormData({ ...formData, newPassword: text })}
            placeholder="Entrez votre nouveau mot de passe"
            error={errors.newPassword}
            secureTextEntry={!showNewPassword}
            autoCapitalize="none"
            leftIcon={<Icon name="lock" size={18} color={colors.inkMuted} />}
            rightIcon={
              <TouchableOpacity
                onPress={() => setShowNewPassword(!showNewPassword)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Icon
                  name={showNewPassword ? 'eye-slash' : 'eye'}
                  size={18}
                  color={colors.inkMuted}
                />
              </TouchableOpacity>
            }
          />
        </View>

        <View className="mb-6">
          <Input
            label="Confirmer le mot de passe *"
            value={formData.confirmPassword}
            onChangeText={text => setFormData({ ...formData, confirmPassword: text })}
            placeholder="Confirmez votre nouveau mot de passe"
            error={errors.confirmPassword}
            secureTextEntry={!showConfirmPassword}
            autoCapitalize="none"
            leftIcon={<Icon name="lock" size={18} color={colors.inkMuted} />}
            rightIcon={
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Icon
                  name={showConfirmPassword ? 'eye-slash' : 'eye'}
                  size={18}
                  color={colors.inkMuted}
                />
              </TouchableOpacity>
            }
          />
        </View>

        {/* Actions */}
        <View className="mb-4">
          <Button
            title={loading ? 'Modification...' : 'Changer le mot de passe'}
            onPress={handleSubmit}
            disabled={loading}
          />
        </View>

        {/* Warning */}
        <View className="bg-warning-weak dark:bg-warning-dark-weak p-4 rounded-control">
          <Text className="text-warning dark:text-warning-dark text-sm">
            <Icon name="exclamation-triangle" size={14} color={colors.warning} />{' '}
            <Text className="font-semibold">Important:</Text> Après avoir changé votre mot de passe,
            vous serez déconnecté de tous vos appareils pour des raisons de sécurité.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
