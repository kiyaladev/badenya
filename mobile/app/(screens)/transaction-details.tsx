import { formatMoney } from '@/utils/format';
import { useReadOnlyDemo } from '@/store/useReadOnlyDemo';
import { getUploadAccessUrl } from '@/services/upload.service';
import PrivateReceiptImage from '@/components/PrivateReceiptImage';
import { useAuthStore } from '@/store/authStore';
import { Alert } from '@/services/dialog.service';
import { getErrorMessage } from '@/utils/errorHandler';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Linking } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTransactionStore } from '@/store/transactionStore';
import { useGroupStore } from '@/store/groupStore';
import { Icon, Loading, StatusText } from '@/components/ui';
import type { StatusTone } from '@/components/ui';
import { useThemeStore } from '@/store/themeStore';
import type { IconName } from '@/components/ui/Icon';
import {
  getOperatorLabel,
  getPaymentMethodLabel,
  getTransactionStatusLabel,
  getTransactionTypeLabel,
} from '@/constants/labels';

export default function TransactionDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [refreshing, setRefreshing] = useState(false);
  const colors = useThemeStore(state => state.colors);

  const {
    currentTransaction,
    isLoading,
    fetchTransactionById,
    verifyTransaction,
    cancelTransaction,
  } = useTransactionStore();
  const { groups, fetchGroupById } = useGroupStore();
  const readOnly = useReadOnlyDemo();
  const user = useAuthStore(state => state.user);
  useEffect(() => {
    if (currentTransaction?.groupId) fetchGroupById(currentTransaction.groupId);
  }, [currentTransaction?.groupId, fetchGroupById]);

  useEffect(() => {
    if (id) {
      loadTransaction();
    }
  }, [id]);

  const loadTransaction = async () => {
    try {
      await fetchTransactionById(id!);
    } catch {
      Alert.alert('Erreur', 'Impossible de charger la transaction');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTransaction();
    setRefreshing(false);
  };

  const handleVerify = async () => {
    Alert.alert('Confirmer la réception', 'Confirmez-vous avoir bien reçu ce montant ?', [
      { text: 'Retour', style: 'cancel' },
      {
        text: 'Confirmer',
        onPress: async () => {
          try {
            const groupId = currentTransaction?.groupId;
            await verifyTransaction(id!);
            await Promise.all([
              loadTransaction(),
              groupId ? fetchGroupById(groupId) : Promise.resolve(),
            ]);
            Alert.alert('Succès', 'Réception confirmée');
          } catch (err: unknown) {
            // Shows the API message (e.g. financial storage unavailable)
            // instead of axios' generic "Request failed with status code".
            Alert.alert('Erreur', getErrorMessage(err, 'Impossible de confirmer la réception'));
          }
        },
      },
    ]);
  };

  const handleCancel = async () => {
    Alert.alert('Annuler la transaction', 'Voulez-vous vraiment annuler cette transaction ?', [
      { text: 'Non', style: 'cancel' },
      {
        text: 'Oui, annuler',
        style: 'destructive',
        onPress: async () => {
          try {
            const groupId = currentTransaction?.groupId;
            await cancelTransaction(id!);
            if (groupId) await fetchGroupById(groupId);
            Alert.alert('Succès', 'Transaction annulée', [
              {
                text: 'OK',
                onPress: () => router.back(),
              },
            ]);
          } catch (err: unknown) {
            Alert.alert('Erreur', getErrorMessage(err, "Impossible d'annuler la transaction"));
          }
        },
      },
    ]);
  };

  if (isLoading && !currentTransaction) {
    return <Loading />;
  }

  if (!currentTransaction) {
    return (
      <View className="flex-1 bg-gray-50 dark:bg-gray-950 items-center justify-center px-6">
        <Icon name="times-circle" size={48} color={colors.inkMuted} />
        <Text
          accessibilityRole="header"
          className="text-gray-900 dark:text-gray-100 text-xl font-semibold mt-3 mb-2"
        >
          Transaction introuvable
        </Text>
        <Text className="text-gray-600 dark:text-gray-300 text-center mb-6">
          Cette transaction n'existe pas ou a été supprimée
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="bg-primary-600 active:bg-primary-700 py-3 px-6 rounded-control"
        >
          <Text className="text-white font-semibold">Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const transaction = currentTransaction;
  const group = groups.find(g => g._id === transaction.groupId);

  const getStatusTone = (): StatusTone => {
    switch (transaction.status) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'failed':
        return 'danger';
      default:
        return 'neutral';
    }
  };

  const getStatusLabel = () => getTransactionStatusLabel(transaction.status);

  const getTypeIcon = (): IconName => {
    switch (transaction.type) {
      case 'contribution':
        return 'money';
      case 'expense':
        return 'credit-card';
      case 'refund':
        return 'reply';
      case 'adjustment':
        return 'balance-scale';
      default:
        return 'file-text-o';
    }
  };

  const getTypeLabel = () => getTransactionTypeLabel(transaction.type);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const member = group?.members.find(
    member => member.userId === user?._id && (!member.status || member.status === 'active')
  );
  const canManage = member?.role === 'admin' || member?.role === 'treasurer';
  const canVerify = transaction.status === 'pending' && canManage;
  const canCancel =
    transaction.status === 'pending' && (canManage || transaction.initiatedBy._id === user?._id);

  const openAttachment = async (url?: string) => {
    if (!url) return;
    try {
      const accessUrl = await getUploadAccessUrl(url);
      if (await Linking.canOpenURL(accessUrl)) {
        await Linking.openURL(accessUrl);
      }
    } catch {
      Alert.alert('Erreur', "Impossible d'ouvrir la pièce jointe");
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-gray-50 dark:bg-gray-950"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View className="p-4">
        {/* Header Card */}
        <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-5 mb-4">
          <View className="flex-row items-start justify-between mb-4">
            <View className="flex-row items-center flex-1 mr-3">
              <View className="w-10 mr-3 items-center">
                <Icon name={getTypeIcon()} size={22} color={colors.inkMuted} />
              </View>
              <View className="flex-1">
                <Text
                  accessibilityRole="header"
                  className="text-gray-900 dark:text-gray-100 text-xl font-semibold"
                >
                  {getTypeLabel()}
                </Text>
                {group && (
                  <Text className="text-gray-600 dark:text-gray-300 text-sm">{group.name}</Text>
                )}
              </View>
            </View>
            <StatusText tone={getStatusTone()} label={getStatusLabel()} />
          </View>

          <View className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <Text
              className={`text-3xl font-semibold tabular-nums ${
                transaction.type === 'contribution'
                  ? 'text-gray-900 dark:text-gray-50'
                  : 'text-danger dark:text-danger-dark'
              }`}
            >
              {transaction.type === 'contribution' ? '+' : '-'}
              {formatMoney(transaction.amount, transaction.currency)}
            </Text>
          </View>
        </View>

        {/* Details Card */}
        <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-4 mb-4">
          <Text
            accessibilityRole="header"
            className="text-gray-900 dark:text-gray-100 text-lg font-semibold mb-4"
          >
            Détails
          </Text>

          {/* Description */}
          {transaction.description && (
            <View className="mb-4">
              <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">Description</Text>
              <Text className="text-gray-900 dark:text-gray-100">{transaction.description}</Text>
            </View>
          )}

          {/* Initiated By */}
          <View className="mb-4">
            <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">Auteur</Text>
            <Text className="text-gray-900 dark:text-gray-100">
              {transaction.initiatedBy.fullName}
            </Text>
          </View>

          {/* Payment Method */}
          {transaction.paymentMethod && (
            <View className="mb-4">
              <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">
                Mode de paiement
              </Text>
              <Text className="text-gray-900 dark:text-gray-100">
                {getPaymentMethodLabel(transaction.paymentMethod.type)}
                {transaction.paymentMethod.provider
                  ? ` · ${getOperatorLabel(transaction.paymentMethod.provider)}`
                  : ''}
              </Text>
              {transaction.paymentMethod.reference && (
                <Text className="text-gray-600 dark:text-gray-300 text-sm mt-1">
                  Réf: {transaction.paymentMethod.reference}
                </Text>
              )}
            </View>
          )}

          {/* Dates */}
          <View className="mb-4">
            <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">Date</Text>
            <Text className="text-gray-900 dark:text-gray-100">
              {formatDate(transaction.createdAt)}
            </Text>
          </View>
        </View>

        {transaction.validatedAt && (
          <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-4 mb-4">
            <Text className="text-gray-900 dark:text-gray-100">
              Validée le {new Date(transaction.validatedAt).toLocaleString('fr-FR')}
              {transaction.validatedBy &&
              typeof transaction.validatedBy === 'object' &&
              transaction.validatedBy.fullName
                ? ` par ${transaction.validatedBy.fullName}`
                : ''}
            </Text>
          </View>
        )}

        {/* Attachments */}
        {transaction.attachments && transaction.attachments.length > 0 && (
          <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-4 mb-4">
            <Text
              accessibilityRole="header"
              className="text-gray-900 dark:text-gray-100 text-lg font-semibold mb-3"
            >
              Justificatifs
            </Text>
            {transaction.attachments.map((attachment, index) => (
              <TouchableOpacity
                key={index}
                className="flex-row items-center p-3 bg-gray-50 dark:bg-gray-950 rounded-control mb-2"
                onPress={() => openAttachment(attachment.url)}
                disabled={!attachment.url}
                accessibilityRole="button"
                accessibilityLabel={`Ouvrir ${attachment.name}`}
              >
                {attachment.type === 'image' && attachment.url ? (
                  <PrivateReceiptImage url={attachment.url} />
                ) : (
                  <Icon
                    name={attachment.type === 'image' ? 'image' : 'file-text-o'}
                    size={20}
                    color={colors.inkMuted}
                  />
                )}
                <View className="flex-1">
                  <Text className="text-gray-900 dark:text-gray-100 font-medium">
                    {attachment.name}
                  </Text>
                  <Text className="text-gray-600 dark:text-gray-300 text-sm">
                    {attachment.filename}
                  </Text>
                </View>
                {attachment.url && <Icon name="external-link" size={14} color={colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Actions */}
        {!readOnly && (canVerify || canCancel) && (
          <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-4 mb-4">
            {canVerify && (
              <TouchableOpacity
                onPress={handleVerify}
                className="bg-primary-600 active:bg-primary-700 py-3 rounded-control mb-3"
              >
                <View className="flex-row items-center justify-center">
                  <Icon name="check" size={16} color={colors.onAccent} />
                  <Text className="text-white font-semibold ml-2">Confirmer la réception</Text>
                </View>
              </TouchableOpacity>
            )}

            {canCancel && (
              <TouchableOpacity
                onPress={handleCancel}
                className="py-3 rounded-control border border-gray-200 dark:border-gray-700 active:bg-gray-50"
              >
                <View className="flex-row items-center justify-center">
                  <Icon name="times" size={16} color={colors.inkMuted} />
                  <Text className="text-gray-600 dark:text-gray-300 font-semibold ml-2">
                    Annuler la transaction
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
