import { Alert } from '@/services/dialog.service';
import { getErrorMessage } from '@/utils/errorHandler';
import { View, Text, ScrollView, TouchableOpacity, Image, Keyboard } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { Button, Icon, Input } from '@/components/ui';
import type { UpdateProfileData } from '@/services/auth.service';
import {
  showImagePicker,
  saveImageLocally,
  deleteImageLocally,
  uploadImage,
  ImageInfo,
} from '@/services/upload.service';
import logger from '@/services/logger';
import { useThemeStore } from '@/store/themeStore';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, updateProfile } = useAuthStore();
  const colors = useThemeStore(state => state.colors);

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [avatar, setAvatar] = useState<ImageInfo | null>(null);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Le nom complet est requis';
    }

    if (!formData.email.trim()) {
      newErrors.email = "L'email est requis";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Le téléphone est requis';
    } else if (!/^[0-9+\s-]{8,}$/.test(formData.phone)) {
      newErrors.phone = 'Numéro invalide';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChooseAvatar = async () => {
    try {
      const images = await showImagePicker({
        allowsMultipleSelection: false,
        quality: 0.7,
        aspect: [1, 1], // Square aspect ratio for avatar
      });

      if (images && images.length > 0) {
        const image = images[0];

        // Save image locally
        const savedPath = await saveImageLocally(image.uri, `avatar_${Date.now()}.jpg`);

        if (savedPath) {
          // Delete old avatar if exists
          if (avatar) {
            await deleteImageLocally(avatar.uri);
          }

          setAvatar({
            ...image,
            uri: savedPath,
          });
        }
      }
    } catch (error) {
      logger.error('EditProfile', 'Error choosing avatar', error);
      Alert.alert('Erreur', 'Impossible de sélectionner la photo');
    }
  };

  const handleSubmit = async () => {
    Keyboard.dismiss();
    if (!validateForm()) {
      Alert.alert('Erreur', 'Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    try {
      setLoading(true);

      // Prepare update data
      const updateData: UpdateProfileData = {
        ...formData,
      };

      if (avatar) {
        const uploadedAvatar = await uploadImage(avatar, { purpose: 'avatar' });
        updateData.avatar = {
          url: uploadedAvatar.url,
          filename: uploadedAvatar.filename,
        };
      }

      // Call backend API to update profile
      await updateProfile(updateData);

      if (avatar) {
        await deleteImageLocally(avatar.uri);
      }

      Alert.alert('Succès', 'Votre profil a été mis à jour', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (err: unknown) {
      Alert.alert('Erreur', getErrorMessage(err, 'Impossible de mettre à jour le profil'));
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
            Modifier le profil
          </Text>
          <Text className="text-gray-600 dark:text-gray-300">
            Mettez à jour vos informations personnelles
          </Text>
        </View>

        {/* Avatar Section */}
        <View className="items-center mb-6">
          {avatar ? (
            <Image
              source={{ uri: avatar.uri }}
              className="w-24 h-24 rounded-full mb-3"
              resizeMode="cover"
            />
          ) : user?.avatar?.url ? (
            <Image
              source={{ uri: user.avatar.url }}
              className="w-24 h-24 rounded-full mb-3"
              resizeMode="cover"
            />
          ) : (
            <View className="w-24 h-24 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full items-center justify-center mb-3">
              <Text className="text-4xl font-semibold text-gray-600 dark:text-gray-300">
                {formData.fullName[0]?.toUpperCase() || 'U'}
              </Text>
            </View>
          )}
          <TouchableOpacity onPress={handleChooseAvatar}>
            <Text className="text-primary-600 dark:text-primary-400 font-medium py-2">
              Changer la photo de profil
            </Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View className="mb-4">
          <Input
            label="Nom complet *"
            value={formData.fullName}
            onChangeText={text => setFormData({ ...formData, fullName: text })}
            placeholder="Votre nom complet"
            error={errors.fullName}
            autoCapitalize="words"
          />
        </View>

        <View className="mb-4">
          <Input
            label="Email *"
            value={formData.email}
            onChangeText={text => setFormData({ ...formData, email: text })}
            placeholder="email@exemple.com"
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View className="mb-6">
          <Input
            label="Téléphone *"
            value={formData.phone}
            onChangeText={text => setFormData({ ...formData, phone: text })}
            placeholder="+225 07 XX XX XX XX"
            error={errors.phone}
            keyboardType="phone-pad"
          />
        </View>

        {/* Actions */}
        <View className="mb-4">
          <Button
            title={loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
            onPress={handleSubmit}
            disabled={loading}
          />
        </View>

        {/* Additional Info */}
        <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 rounded-control">
          <View className="flex-row">
            <Icon name="info-circle" size={14} color={colors.inkMuted} />
            <Text className="text-gray-600 dark:text-gray-300 text-sm ml-2 flex-1">
              <Text className="font-semibold">Note:</Text> Certaines informations comme votre email
              peuvent nécessiter une vérification avant d'être modifiées.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
