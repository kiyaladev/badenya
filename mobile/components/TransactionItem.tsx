import { formatMoney } from '@/utils/format';
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Transaction } from '@/services/transaction.service';
import { Icon } from '@/components/ui';
import { useThemeStore } from '@/store/themeStore';
import type { IconName } from '@/components/ui';
import {
  getCategoryLabel,
  getPaymentMethodLabel,
  getTransactionStatusLabel,
  getTransactionTypeLabel,
} from '@/constants/labels';

interface TransactionItemProps {
  transaction: Transaction;
}

function TransactionItem({ transaction }: TransactionItemProps) {
  const router = useRouter();
  const colors = useThemeStore(state => state.colors);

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

  const getStatusClasses = () => {
    switch (transaction.status) {
      case 'completed':
        return {
          dot: 'bg-success dark:bg-success-dark',
          text: 'text-success dark:text-success-dark',
        };
      case 'pending':
        return {
          dot: 'bg-warning dark:bg-warning-dark',
          text: 'text-warning dark:text-warning-dark',
        };
      case 'failed':
        return { dot: 'bg-danger dark:bg-danger-dark', text: 'text-danger dark:text-danger-dark' };
      default:
        return { dot: 'bg-gray-400', text: 'text-gray-600 dark:text-gray-300' };
    }
  };

  const formatAmount = () => {
    const sign = transaction.type === 'contribution' ? '+' : '-';
    // Charte : montants en ink ; seul un montant négatif passe en danger.
    const color =
      sign === '+' ? 'text-gray-900 dark:text-gray-50' : 'text-danger dark:text-danger-dark';

    return (
      <Text className={`text-base font-semibold tabular-nums ${color}`}>
        {sign}
        {formatMoney(transaction.amount, transaction.currency)}
      </Text>
    );
  };

  const formatDate = () => {
    const date = new Date(transaction.createdAt);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <TouchableOpacity
      className="bg-white dark:bg-gray-800 px-4 py-4 border-b border-gray-200 dark:border-gray-700"
      onPress={() => {
        router.push(`/(screens)/transaction-details?id=${transaction._id}`);
      }}
    >
      <View className="flex-row items-center">
        {/* Icon */}
        <View className="w-8 items-center mr-3">
          <Icon name={getTypeIcon()} size={18} color={colors.inkMuted} />
        </View>

        {/* Transaction Info */}
        <View className="flex-1">
          <Text className="text-gray-900 dark:text-gray-100 font-medium mb-1">
            {transaction.description || getTransactionTypeLabel(transaction.type)}
          </Text>
          <View className="flex-row flex-wrap gap-y-1 items-center">
            <Text className="text-gray-600 dark:text-gray-300 text-xs mr-2">{formatDate()}</Text>
            {transaction.category && (
              <>
                <Text className="text-gray-400 text-xs mr-2">·</Text>
                <Text className="text-gray-600 dark:text-gray-300 text-xs">
                  {getCategoryLabel(transaction.category)}
                </Text>
              </>
            )}
          </View>
          {transaction.status !== 'completed' && (
            <View className="flex-row items-center mt-1">
              <View className={`w-1.5 h-1.5 rounded-full mr-1.5 ${getStatusClasses().dot}`} />
              <Text className={`text-xs ${getStatusClasses().text}`}>
                {getTransactionStatusLabel(transaction.status)}
              </Text>
            </View>
          )}
        </View>

        {/* Amount */}
        <View className="items-end">
          {formatAmount()}
          {transaction.paymentMethod && (
            <Text className="text-gray-500 dark:text-gray-400 text-xs mt-1">
              {getPaymentMethodLabel(transaction.paymentMethod.type)}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default React.memo(TransactionItem);
