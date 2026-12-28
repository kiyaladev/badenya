import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Proposal } from '@/services/proposal.service';
import { Icon, StatusText } from '@/components/ui';
import { proposalStatuses, voteSummary } from '@/utils/proposalDisplay';
import { formatMoney } from '@/utils/format';
import { useThemeStore } from '@/store/themeStore';
import { getCategoryLabel } from '@/constants/labels';

interface VoteCardProps {
  proposal: Proposal;
}

function VoteCard({ proposal }: VoteCardProps) {
  const router = useRouter();

  const colors = useThemeStore(state => state.colors);

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const handlePress = () => {
    router.push(`/(screens)/proposal-details?id=${proposal._id}`);
  };

  const stats = voteSummary(proposal);
  const progress = Math.round((100 * stats.votesFor) / Math.max(1, stats.totalVotes));
  const isActive = proposal.status === 'pending';

  return (
    <TouchableOpacity
      onPress={handlePress}
      className="bg-white dark:bg-gray-800 rounded-control p-4 mb-3 border border-gray-200 dark:border-gray-700"
      activeOpacity={0.7}
    >
      {/* Header */}
      <View className="flex-row items-start justify-between mb-3">
        <View className="flex-1 mr-3">
          <Text
            accessibilityRole="header"
            className="text-gray-900 dark:text-gray-50 font-semibold text-base mb-1"
          >
            {proposal.title}
          </Text>
          <Text className="text-gray-600 dark:text-gray-300 text-sm" numberOfLines={2}>
            {proposal.description}
          </Text>
        </View>

        {/* Status Badge */}
        <StatusText size="xs" {...proposalStatuses[proposal.status]} />
      </View>

      {/* Amount */}
      <View className="mb-3">
        <View>
          <Text className="text-gray-500 dark:text-gray-400 text-xs mb-1">Montant</Text>
          <Text className="text-gray-900 dark:text-gray-50 font-semibold text-lg tabular-nums">
            {formatMoney(proposal.amount, proposal.currency)}
          </Text>
        </View>
      </View>

      {/* Progress Bar */}
      {isActive && (
        <View className="mb-3">
          <View className="flex-row justify-between mb-1">
            <Text className="text-gray-600 dark:text-gray-300 text-xs">Votes favorables</Text>
            <Text className="text-gray-900 dark:text-gray-100 text-xs font-medium tabular-nums">
              {progress}%
            </Text>
          </View>
          <View className="h-2 bg-gray-100 dark:bg-gray-950 rounded-sm overflow-hidden">
            <View
              className="h-full bg-primary-600 dark:bg-primary-400"
              style={{ width: `${progress}%` }}
            />
          </View>
        </View>
      )}

      {/* Vote Stats */}
      <View className="flex-row items-center justify-between mb-3 pb-3 border-b border-gray-100 dark:border-gray-700">
        <View className="flex-row items-center">
          <View className="flex-row items-center mr-4">
            <Icon name="thumbs-up" size={14} color={colors.inkMuted} />
            <Text className="ml-1.5 text-gray-900 dark:text-gray-100 text-sm font-medium tabular-nums">
              {stats.votesFor}
            </Text>
          </View>
          <View className="flex-row items-center mr-4">
            <Icon name="thumbs-down" size={14} color={colors.inkMuted} />
            <Text className="ml-1.5 text-gray-900 dark:text-gray-100 text-sm font-medium tabular-nums">
              {stats.votesAgainst}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Icon name="minus-circle" size={14} color={colors.inkMuted} />
            <Text className="ml-1.5 text-gray-900 dark:text-gray-100 text-sm font-medium tabular-nums">
              {stats.votesAbstain}
            </Text>
          </View>
        </View>

        <Text className="text-gray-500 dark:text-gray-400 text-xs">
          {stats.totalVotes} vote{stats.totalVotes > 1 ? 's' : ''}
        </Text>
      </View>

      {/* Footer */}
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-gray-500 dark:text-gray-400 text-xs">
            Catégorie : {getCategoryLabel(proposal.category)}
          </Text>
        </View>

        {proposal.votingDeadline && (
          <Text className="text-gray-500 dark:text-gray-400 text-xs">
            {isActive ? 'Fin: ' : 'Terminé: '}
            {formatDate(proposal.votingDeadline)}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default React.memo(VoteCard);
