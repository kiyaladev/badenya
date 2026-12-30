import { amountError, formatMoney, parseAmountValue } from '@/utils/format';
import { getErrorMessage } from '@/utils/errorHandler';
import { Alert } from '@/services/dialog.service';
import { View, Text, ScrollView, TouchableOpacity, Keyboard } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useProposalStore } from '@/store/proposalStore';
import { useGroupStore } from '@/store/groupStore';
import { Button, EmptyState, Icon, Input, Loading } from '@/components/ui';
import type { IconName } from '@/components/ui/Icon';
import { TRANSACTION_CATEGORY_LABELS } from '@/constants/labels';
import { useThemeStore } from '@/store/themeStore';

type ProposalCategory = 'loan' | 'investment' | 'charity' | 'event' | 'emergency' | 'other';

export default function CreateProposalScreen() {
  const router = useRouter();
  const { groupId: routeGroupId } = useLocalSearchParams<{ groupId?: string }>();
  const { createProposal, isLoading: isSubmitting } = useProposalStore();
  const { groups, fetchGroups, isLoading: isGroupsLoading } = useGroupStore();

  const colors = useThemeStore(state => state.colors);
  const [selectedGroupId, setSelectedGroupId] = useState<string>(routeGroupId || '');

  useEffect(() => {
    if (groups.length === 0) {
      fetchGroups();
    }
  }, []);

  useEffect(() => {
    if (routeGroupId) {
      setSelectedGroupId(routeGroupId);
    } else if (!selectedGroupId && groups.length > 0) {
      setSelectedGroupId(groups[0]._id);
    }
  }, [routeGroupId, groups, selectedGroupId]);

  const group = groups.find(g => g._id === selectedGroupId);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    amount: '',
    category: 'other' as ProposalCategory,
    recipientName: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const categories: Array<{ value: ProposalCategory; icon: IconName }> = [
    { value: 'loan', icon: 'money' },
    { value: 'emergency', icon: 'exclamation-triangle' },
    { value: 'event', icon: 'calendar' },
    { value: 'other', icon: 'file-text-o' },
  ];

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est requis';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Expliquez brièvement à quoi servira la dépense';
    }

    const currency = group?.currency || 'XOF';
    const amountValidationError = amountError(formData.amount, currency);
    if (amountValidationError) {
      newErrors.amount = amountValidationError;
    } else if (parseAmountValue(formData.amount) > 100_000_000) {
      newErrors.amount = `Le montant ne peut pas dépasser 100 000 000 ${currency}`;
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

    if (!selectedGroupId || !group) {
      Alert.alert('Erreur', 'Veuillez sélectionner un groupe valide');
      return;
    }

    try {
      await createProposal(selectedGroupId, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        amount: parseAmountValue(formData.amount),
        category: formData.category,
        recipient: formData.recipientName.trim()
          ? { name: formData.recipientName.trim() }
          : undefined,
      });

      Alert.alert('Succès', 'Proposition créée avec succès', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (err: unknown) {
      Alert.alert('Erreur', getErrorMessage(err, 'Impossible de créer la proposition'));
    }
  };

  if (isGroupsLoading && groups.length === 0) {
    return <Loading />;
  }

  if (groups.length === 0) {
    return (
      <View className="flex-1 bg-gray-50 dark:bg-gray-950 items-center justify-center px-6">
        <EmptyState
          title="Aucun groupe actif"
          description="Vous devez faire partie d'un groupe d'épargne pour créer une proposition de dépense."
          actionLabel="Créer un groupe"
          onAction={() => router.push('/(screens)/create-group')}
        />
      </View>
    );
  }

  if (!group) {
    return (
      <View className="flex-1 bg-gray-50 dark:bg-gray-950 items-center justify-center px-6">
        <Icon name="times-circle" size={48} color={colors.inkMuted} />
        <Text
          accessibilityRole="header"
          className="text-gray-900 dark:text-gray-100 text-xl font-semibold mt-3 mb-2"
        >
          Groupe introuvable
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="bg-primary-600 active:bg-primary-700 py-3 px-6 rounded-control mt-2"
        >
          <Text className="text-white font-semibold">Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <View className="px-6 py-6">
        {/* Header */}
        <View className="mb-6">
          <Text className="text-gray-600 dark:text-gray-300">
            Créez une proposition pour le groupe {group.name}
          </Text>
        </View>

        {/* Group Selector when not routed with groupId */}
        {!routeGroupId && groups.length > 1 && (
          <View className="mb-6">
            <Text className="text-gray-700 dark:text-gray-200 font-medium mb-2">
              Groupe concerné *
            </Text>
            <View className="bg-white dark:bg-gray-800 rounded-control border border-gray-200 dark:border-gray-700 overflow-hidden">
              {groups.map((g, index) => {
                const isSelected = g._id === selectedGroupId;
                return (
                  <TouchableOpacity
                    key={g._id}
                    onPress={() => setSelectedGroupId(g._id)}
                    className={`flex-row items-center justify-between p-3.5 ${
                      index !== groups.length - 1
                        ? 'border-b border-gray-200 dark:border-gray-700'
                        : ''
                    } ${isSelected ? 'bg-primary-50 dark:bg-primary-950' : ''}`}
                  >
                    <View className="flex-row items-center flex-1 mr-3">
                      <View className="w-6 items-center mr-3">
                        <Icon
                          name="users"
                          size={16}
                          color={isSelected ? colors.accent : colors.inkMuted}
                        />
                      </View>
                      <View className="flex-1">
                        <Text
                          className={`font-medium ${
                            isSelected
                              ? 'text-primary-700 dark:text-primary-400 font-semibold'
                              : 'text-gray-800 dark:text-gray-100'
                          }`}
                        >
                          {g.name}
                        </Text>
                        <Text className="text-gray-500 dark:text-gray-400 text-xs tabular-nums">
                          {formatMoney(g.balance, g.currency)} disponible • {g.members.length}{' '}
                          membres
                        </Text>
                      </View>
                    </View>
                    <View
                      className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
                        isSelected
                          ? 'border-primary-600 dark:border-primary-400'
                          : 'border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      {isSelected && (
                        <View className="w-2.5 h-2.5 rounded-full bg-primary-600 dark:bg-primary-400" />
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Title */}
        <View className="mb-4">
          <Input
            label="Titre *"
            value={formData.title}
            onChangeText={text => setFormData({ ...formData, title: text })}
            placeholder="Ex: Prêt pour projet personnel"
            error={errors.title}
            maxLength={100}
          />
        </View>

        {/* Description */}
        <View className="mb-4">
          <Input
            label="Description *"
            value={formData.description}
            onChangeText={text => setFormData({ ...formData, description: text })}
            placeholder="À quoi servira cette dépense ?"
            error={errors.description}
            multiline
            numberOfLines={3}
            maxLength={500}
          />
        </View>

        {/* Amount */}
        <View className="mb-4">
          <Input
            label="Montant *"
            value={formData.amount}
            onChangeText={text => setFormData({ ...formData, amount: text })}
            placeholder="Ex: 50000"
            keyboardType="numeric"
            error={errors.amount}
            rightIcon={
              <Text className="text-gray-500 dark:text-gray-400 text-sm">
                {group?.currency || 'XOF'}
              </Text>
            }
          />
        </View>

        {/* Category */}
        <View className="mb-4">
          <Text className="text-gray-700 dark:text-gray-200 font-medium mb-2">Catégorie *</Text>
          <View className="flex-row flex-wrap gap-2">
            {categories.map(cat => {
              const isSelected = formData.category === cat.value;
              return (
                <TouchableOpacity
                  key={cat.value}
                  onPress={() => setFormData({ ...formData, category: cat.value })}
                  className={`flex-row items-center px-4 py-3 rounded-control border ${
                    isSelected
                      ? 'border-primary-600 bg-primary-50 dark:border-primary-400 dark:bg-primary-950'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
                >
                  <Icon
                    name={cat.icon}
                    size={14}
                    color={isSelected ? colors.accent : colors.inkMuted}
                  />
                  <Text
                    className={`ml-2 font-medium ${
                      isSelected
                        ? 'text-primary-700 dark:text-primary-400'
                        : 'text-gray-900 dark:text-gray-100'
                    }`}
                  >
                    {TRANSACTION_CATEGORY_LABELS[cat.value]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Recipient (Optional) */}
        <View className="mb-6">
          <Input
            label="Bénéficiaire (optionnel)"
            value={formData.recipientName}
            onChangeText={text => setFormData({ ...formData, recipientName: text })}
            placeholder="Ex: Jean Dupont"
          />
        </View>

        {/* Submit Button */}
        <Button
          title="Créer la proposition"
          onPress={handleSubmit}
          disabled={isSubmitting}
          loading={isSubmitting}
        />

        <View className="h-6" />
      </View>
    </ScrollView>
  );
}
