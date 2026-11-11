import { Alert } from '@/services/dialog.service';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, TextInput } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useProposalStore } from '@/store/proposalStore';
import { useAuthStore } from '@/store/authStore';
import proposalService from '@/services/proposal.service';
import { useGroupStore } from '@/store/groupStore';
import { getErrorMessage } from '@/utils/errorHandler';
import { Icon, Loading, StatusText } from '@/components/ui';
import type { StatusTone } from '@/components/ui';
import { useThemeStore } from '@/store/themeStore';
import { getCategoryLabel } from '@/constants/labels';

export default function ProposalDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [refreshing, setRefreshing] = useState(false);
  const [comment, setComment] = useState('');
  const [isVoting, setIsVoting] = useState(false);
  // Choix en cours d'envoi : affiché en accent (charte) le temps de l'enregistrement.
  const [pendingVote, setPendingVote] = useState<'for' | 'against' | 'abstain' | null>(null);
  const colors = useThemeStore(state => state.colors);

  const {
    currentProposal,
    isLoading,
    fetchProposalById,
    executeProposal,
    cancelProposal,
    voteOnProposal,
  } = useProposalStore();
  const { user } = useAuthStore();
  const groups = useGroupStore(state => state.groups);
  const fetchGroupById = useGroupStore(state => state.fetchGroupById);
  useEffect(() => {
    if (currentProposal?.groupId) fetchGroupById(currentProposal.groupId);
  }, [currentProposal?.groupId, fetchGroupById]);

  useEffect(() => {
    if (id) {
      loadProposal();
    }
  }, [id]);

  const loadProposal = async () => {
    try {
      await fetchProposalById(id!);
    } catch {
      Alert.alert('Erreur', 'Impossible de charger la proposition');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProposal();
    setRefreshing(false);
  };

  const handleVote = async (vote: 'for' | 'against' | 'abstain') => {
    setIsVoting(true);
    setPendingVote(vote);
    try {
      await voteOnProposal(id!, { vote, comment: comment.trim() || undefined });
      setComment('');
      Alert.alert('Succès', 'Votre vote a été enregistré');
    } catch (error) {
      Alert.alert('Erreur', getErrorMessage(error, "Impossible d'enregistrer votre vote"));
    } finally {
      setIsVoting(false);
      setPendingVote(null);
    }
  };

  const handleExecute = async () => {
    Alert.alert(
      'Effectuer la dépense',
      'Voulez-vous effectuer cette dépense et créer la transaction ?',
      [
        { text: 'Retour', style: 'cancel' },
        {
          text: 'Effectuer',
          onPress: async () => {
            try {
              await executeProposal(id!);
              Alert.alert('Succès', 'Dépense effectuée');
              loadProposal();
            } catch (err: unknown) {
              // Shows the API message (e.g. financial storage unavailable)
              // instead of axios' generic "Request failed with status code".
              Alert.alert('Erreur', getErrorMessage(err, "Impossible d'effectuer la dépense"));
            }
          },
        },
      ]
    );
  };

  const handleCancelProposal = () => {
    Alert.alert(
      'Retirer la proposition',
      'Voulez-vous retirer cette proposition ? Elle ne pourra plus être votée ni dépensée.',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui, retirer',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelProposal(id!);
              Alert.alert('Succès', 'Proposition retirée', [
                {
                  text: 'OK',
                  onPress: () => router.back(),
                },
              ]);
            } catch (err: unknown) {
              // Shows the API message (e.g. financial storage unavailable)
              // instead of axios' generic "Request failed with status code".
              Alert.alert('Erreur', getErrorMessage(err, 'Impossible de retirer la proposition'));
            }
          },
        },
      ]
    );
  };

  if (isLoading && !currentProposal) {
    return <Loading />;
  }

  if (!currentProposal) {
    return (
      <View className="flex-1 bg-gray-50 dark:bg-gray-950 items-center justify-center px-6">
        <Icon name="times-circle" size={48} color={colors.inkMuted} />
        <Text className="text-gray-800 dark:text-gray-100 text-xl font-semibold mb-2">
          Proposition introuvable
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="bg-primary-600 py-3 px-6 rounded-control mt-4"
        >
          <Text className="text-white font-semibold">Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const proposal = currentProposal;

  const getStatusTone = (): StatusTone => {
    switch (proposal.status) {
      case 'approved':
      case 'executed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'danger';
      default:
        return 'neutral';
    }
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: proposal.currency || 'XOF',
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const currentUserId = user?._id || user?.id;
  const hasUserVoted = proposal.votes.some(v => v.userId === currentUserId);
  const canVote =
    proposal.status === 'pending' &&
    !hasUserVoted &&
    new Date(proposal.votingDeadline).getTime() > Date.now();
  const member = groups
    .find(group => group._id === proposal.groupId)
    ?.members.find(member => member.userId === currentUserId);
  const canManage = member?.role === 'admin' || member?.role === 'treasurer';
  const canExecute = canManage && proposal.status === 'approved' && !proposal.executedAt;
  const canClose =
    proposal.status === 'pending' &&
    (canManage || proposal.proposedBy._id === currentUserId) &&
    new Date(proposal.votingDeadline).getTime() <= Date.now();
  const isCreator = proposal.proposedBy._id === currentUserId;
  const canCancel =
    (proposal.status === 'pending' || proposal.status === 'approved') &&
    !proposal.executedAt &&
    isCreator;

  return (
    <ScrollView
      className="flex-1 bg-gray-50 dark:bg-gray-950"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View className="p-4">
        {/* Header Card */}
        <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-5 mb-4">
          <View className="flex-row items-start justify-between mb-4">
            <View className="flex-1 mr-2">
              <Text className="text-gray-900 dark:text-gray-50 text-2xl font-semibold mb-2">
                {proposal.title}
              </Text>
              <StatusText
                tone={getStatusTone()}
                label={
                  proposal.status === 'approved'
                    ? 'Approuvée'
                    : proposal.status === 'pending'
                      ? 'En attente'
                      : proposal.status === 'rejected'
                        ? 'Rejetée'
                        : proposal.status === 'expired'
                          ? 'Expirée'
                          : proposal.status === 'executed'
                            ? 'Exécutée'
                            : proposal.status
                }
              />
            </View>
          </View>

          {/* Amount */}
          <View className="border-t border-gray-200 dark:border-gray-700 pt-4 mb-4">
            <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">Montant demandé</Text>
            <Text className="text-gray-900 dark:text-gray-50 text-3xl font-semibold tabular-nums">
              {formatAmount(proposal.amount)}
            </Text>
          </View>

          {/* Description */}
          <View className="mb-4">
            <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">Description</Text>
            <Text className="text-gray-800 dark:text-gray-100">{proposal.description}</Text>
          </View>

          {/* Category */}
          <View>
            <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">Catégorie</Text>
            <Text className="text-gray-800 dark:text-gray-100">
              {getCategoryLabel(proposal.category)}
            </Text>
          </View>
        </View>

        {/* Voting Results */}
        {proposal.result && (
          <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-4 mb-4">
            <Text className="text-gray-800 dark:text-gray-100 text-lg font-semibold mb-4">
              Résultats du vote
            </Text>

            {/* Vote Breakdown : le point devant chaque libellé sert de légende à la barre */}
            <View className="mb-4">
              {(
                [
                  {
                    label: 'Pour',
                    value: proposal.result.votesFor,
                    dot: 'bg-primary-600 dark:bg-primary-400',
                  },
                  {
                    label: 'Contre',
                    value: proposal.result.votesAgainst,
                    dot: 'bg-gray-600 dark:bg-gray-400',
                  },
                  {
                    label: 'Abstentions',
                    value: proposal.result.votesAbstain,
                    // Abstentions en `border` : contour pour que le point reste visible sur fond blanc.
                    dot: 'bg-gray-200 border border-gray-300 dark:bg-gray-700 dark:border-gray-600',
                  },
                ] as const
              ).map(row => (
                <View key={row.label} className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center">
                    <View className={`w-1.5 h-1.5 rounded-full mr-2 ${row.dot}`} />
                    <Text className="text-gray-600 dark:text-gray-300">{row.label}</Text>
                  </View>
                  <Text className="text-gray-900 dark:text-gray-50 font-semibold tabular-nums">
                    {row.value}
                  </Text>
                </View>
              ))}
            </View>

            {/* Barre de résultat : Pour en accent, Contre en ink-muted, abstentions en border */}
            <View className="bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 h-2.5 rounded-sm overflow-hidden mb-2 flex-row">
              {(
                [
                  {
                    value: proposal.result.votesFor,
                    className: 'bg-primary-600 dark:bg-primary-400',
                  },
                  {
                    value: proposal.result.votesAgainst,
                    className: 'bg-gray-600 dark:bg-gray-400',
                  },
                  {
                    value: proposal.result.votesAbstain,
                    className: 'bg-gray-200 dark:bg-gray-700',
                  },
                ] as const
              ).map((segment, index) => (
                <View
                  key={index}
                  className={`h-full ${segment.className}`}
                  style={{
                    width: `${(segment.value / Math.max(1, proposal.result!.totalVotes)) * 100}%`,
                  }}
                />
              ))}
            </View>
            <Text className="text-gray-600 dark:text-gray-300 text-sm text-center tabular-nums">
              {proposal.result.totalVotes} vote(s) • {proposal.result.participationRate.toFixed(0)}%
              de participation
            </Text>
          </View>
        )}

        {/* Details */}
        <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-4 mb-4">
          <Text className="text-gray-800 dark:text-gray-100 text-lg font-semibold mb-3">
            Détails
          </Text>

          <View className="mb-3">
            <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">Proposé par</Text>
            <Text className="text-gray-800 dark:text-gray-100">{proposal.proposedBy.fullName}</Text>
          </View>

          {proposal.recipient && (
            <View className="mb-3">
              <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">Bénéficiaire</Text>
              <Text className="text-gray-800 dark:text-gray-100">
                {proposal.recipient.name || 'Non spécifié'}
              </Text>
              {proposal.recipient.details && (
                <Text className="text-gray-600 dark:text-gray-300 text-sm mt-1">
                  {proposal.recipient.details}
                </Text>
              )}
            </View>
          )}

          <View className="mb-3">
            <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">Date de création</Text>
            <Text className="text-gray-800 dark:text-gray-100">
              {formatDate(proposal.createdAt)}
            </Text>
          </View>

          <View className="mb-3">
            <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">Échéance du vote</Text>
            <Text className="text-gray-800 dark:text-gray-100">
              {formatDate(proposal.votingDeadline)}
            </Text>
          </View>

          {proposal.executedAt && (
            <View>
              <Text className="text-gray-600 dark:text-gray-300 text-sm mb-1">
                Date d'exécution
              </Text>
              <Text className="text-gray-800 dark:text-gray-100">
                {formatDate(proposal.executedAt)}
              </Text>
            </View>
          )}
        </View>

        {/* Actions */}
        {(canVote || canExecute || canCancel || canClose) && (
          <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-4 mb-4">
            {canClose && (
              <TouchableOpacity
                className="bg-primary-600 active:bg-primary-700 py-3 rounded-control mb-3"
                onPress={async () => {
                  try {
                    await proposalService.closeProposal(id!);
                    await loadProposal();
                  } catch (error) {
                    Alert.alert('Clôture impossible', getErrorMessage(error));
                  }
                }}
              >
                <Text className="text-white text-center font-semibold">
                  Clôturer le vote et compter les voix
                </Text>
              </TouchableOpacity>
            )}
            {canVote && (
              <View className="mb-3">
                <Text className="text-gray-800 dark:text-gray-100 font-semibold mb-2">
                  Votre vote
                </Text>
                <TextInput
                  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control px-3 py-3 mb-3 text-gray-900 dark:text-gray-100"
                  placeholder="Commentaire (optionnel)"
                  placeholderTextColor={colors.placeholder}
                  value={comment}
                  onChangeText={setComment}
                  maxLength={500}
                />
                <View className="flex-row">
                  {(
                    [
                      { value: 'for', label: 'Pour', icon: 'thumbs-o-up' },
                      { value: 'against', label: 'Contre', icon: 'thumbs-o-down' },
                      { value: 'abstain', label: 'Abstention', icon: 'minus-circle' },
                    ] as const
                  ).map((option, index) => {
                    // Boutons neutres (bordure + icône) ; le choix fait passe en accent.
                    const selected = pendingVote === option.value;
                    return (
                      <TouchableOpacity
                        key={option.value}
                        disabled={isVoting}
                        onPress={() => handleVote(option.value)}
                        accessibilityState={{ selected, disabled: isVoting }}
                        className={`flex-1 min-h-[48px] py-3 px-1 rounded-control border flex-row items-center justify-center ${
                          selected
                            ? 'border-primary-600 bg-primary-50 dark:border-primary-400 dark:bg-primary-950'
                            : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 active:bg-gray-50'
                        } ${index < 2 ? 'mr-2' : ''} ${isVoting && !selected ? 'opacity-50' : ''}`}
                      >
                        <Icon
                          name={option.icon}
                          size={14}
                          color={selected ? colors.accent : colors.inkMuted}
                        />
                        <Text
                          className={`ml-1.5 text-center font-semibold ${
                            selected
                              ? 'text-primary-700 dark:text-primary-400'
                              : 'text-gray-900 dark:text-gray-100'
                          }`}
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {canExecute && (
              <TouchableOpacity
                onPress={handleExecute}
                className={`bg-primary-600 active:bg-primary-700 py-3 rounded-control ${canCancel ? 'mb-3' : ''}`}
              >
                <View className="flex-row items-center justify-center">
                  <Icon name="play" size={16} color={colors.onAccent} />
                  <Text className="text-white font-semibold ml-2">Effectuer la dépense</Text>
                </View>
              </TouchableOpacity>
            )}

            {canCancel && (
              <TouchableOpacity
                onPress={handleCancelProposal}
                className="py-3 rounded-control border border-gray-200 dark:border-gray-700 active:bg-gray-50"
              >
                <View className="flex-row items-center justify-center">
                  <Icon name="times-circle" size={16} color={colors.inkMuted} />
                  <Text className="text-gray-600 dark:text-gray-300 font-semibold ml-2">
                    Retirer la proposition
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
