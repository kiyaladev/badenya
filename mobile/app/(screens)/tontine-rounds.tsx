import { formatMoney } from '@/utils/format';
import { useReadOnlyDemo } from '@/store/useReadOnlyDemo';
import { Alert } from '@/services/dialog.service';
import { getErrorMessage } from '@/utils/errorHandler';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Share,
  RefreshControl,
  TextInput,
} from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useGroupStore } from '@/store/groupStore';
import { useAuthStore } from '@/store/authStore';
import tontineService, { TontineSchedule } from '@/services/tontine.service';
import { Button, Icon, Loading, Badge } from '@/components/ui';
import { getFrequencyLabel } from '@/constants/labels';
import { useThemeStore } from '@/store/themeStore';

export default function TontineRoundsScreen() {
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const { groups, fetchGroupById } = useGroupStore();
  const readOnly = useReadOnlyDemo();
  const { user } = useAuthStore();
  const colors = useThemeStore(state => state.colors);

  const group = groups.find(g => g._id === groupId);

  const [customIntervalDays, setCustomIntervalDays] = useState('');
  const [schedule, setSchedule] = useState<TontineSchedule | null>(null);
  const [history, setHistory] = useState<TontineSchedule[]>([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [hasMoreHistory, setHasMoreHistory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);

  const currentUserId = user?._id || user?.id;
  const userMember = currentUserId
    ? group?.members.find(m => m.userId === currentUserId)
    : undefined;
  const isAdmin = !readOnly && (userMember?.role === 'admin' || userMember?.role === 'treasurer');

  const loadSchedule = useCallback(async () => {
    if (!groupId) return;
    try {
      const data = await tontineService.getTontineSchedule(groupId, group);
      setSchedule(data);
      const cycles = await tontineService.getCycleHistory(groupId);
      setHistory(cycles);
      setHistoryPage(1);
      setHasMoreHistory(cycles.length === 20);
    } catch {
      Alert.alert('Erreur', 'Impossible de charger le tour de rôle');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [groupId, group]);

  useEffect(() => {
    if (groupId && !group) {
      fetchGroupById(groupId);
    }
  }, [groupId, group, fetchGroupById]);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSchedule();
  };

  const handleAdvanceRound = () => {
    Alert.alert(
      'Confirmer le versement',
      `Confirmez-vous que le tour n°${schedule?.currentRoundNumber} a été versé au bénéficiaire ? Le tour suivant deviendra actif.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: async () => {
            if (!groupId) return;
            setUpdating(true);
            try {
              const updated = await tontineService.advanceToNextRound(groupId);
              setSchedule(updated);
              Alert.alert('Succès', 'Le tour a été mis à jour avec succès.');
            } catch (error) {
              Alert.alert('Versement refusé', getErrorMessage(error, 'Le tour reste inchangé.'));
            } finally {
              setUpdating(false);
            }
          },
        },
      ]
    );
  };

  const handleMoveRound = async (index: number, direction: 'up' | 'down') => {
    if (!schedule) return;
    const newRounds = [...schedule.rounds];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= newRounds.length) return;

    // Don't swap completed rounds
    if (newRounds[index].status === 'completed' || newRounds[targetIndex].status === 'completed') {
      Alert.alert('Information', 'Les tours déjà terminés ne peuvent pas être déplacés.');
      return;
    }

    const temp = newRounds[index];
    newRounds[index] = newRounds[targetIndex];
    newRounds[targetIndex] = temp;

    setUpdating(true);
    try {
      const updated = await tontineService.reorderRounds(schedule.groupId, newRounds);
      setSchedule(updated);
    } catch {
      Alert.alert('Erreur', "Impossible de réorganiser l'ordre des tours.");
    } finally {
      setUpdating(false);
    }
  };

  const handleShareSchedule = async () => {
    if (!schedule || !group) return;

    const roundsText = schedule.rounds
      .map(
        r =>
          `• Tour ${r.roundNumber}: ${r.beneficiaryName} (${new Date(r.payoutDate).toLocaleDateString('fr-FR')}) - ${
            r.status === 'completed' ? 'Effectué' : r.status === 'current' ? 'EN COURS' : 'À venir'
          }`
      )
      .join('\n');

    const message =
      `*Badenya — Ordre des tours de la Tontine : ${group.name}*\n\n` +
      `Cycle : ${schedule.cycleNumber}\n` +
      `Montant de la cagnotte par tour : ${schedule.potAmount.toLocaleString('fr-FR')} ${group.currency}\n` +
      `Fréquence : ${getFrequencyLabel(group.contributionSettings?.frequency ?? group.frequency)}\n\n` +
      `Calendrier des tours :\n${roundsText}\n\n` +
      `Géré en toute transparence sur l'application Badenya.`;

    try {
      await Share.share({
        message,
        title: `Tontine ${group.name} - Tour de rôle`,
      });
    } catch {
      // User cancelled share
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!group || !schedule) {
    return (
      <View className="flex-1 justify-center items-center p-6 bg-gray-50 dark:bg-gray-950">
        <Icon name="refresh" size={40} color={colors.inkMuted} />
        <Text
          accessibilityRole="header"
          className="text-gray-900 dark:text-gray-100 text-lg font-semibold mt-4 mb-2"
        >
          Aucun calendrier trouvé
        </Text>
        {isAdmin && (
          <>
            <Text className="text-gray-600 dark:text-gray-300 text-center mb-6">
              Vous pouvez initialiser le calendrier de rotation pour ce groupe.
            </Text>
            {group?.frequency === 'custom' && (
              <TextInput
                accessibilityLabel="Intervalle en jours"
                placeholder="Intervalle personnalisé en jours"
                keyboardType="number-pad"
                value={customIntervalDays}
                onChangeText={setCustomIntervalDays}
                placeholderTextColor={colors.placeholder}
                className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-control p-3 mb-4"
              />
            )}
            <Button
              disabled={!isAdmin || updating}
              onPress={async () => {
                if (!group || !isAdmin) return;
                setUpdating(true);
                try {
                  await tontineService.saveTontineSchedule(
                    tontineService.generateDefaultSchedule(
                      group,
                      group.frequency === 'custom' ? Number(customIntervalDays) : undefined
                    )
                  );
                  await loadSchedule();
                } catch (error) {
                  Alert.alert('Calendrier non créé', getErrorMessage(error));
                } finally {
                  setUpdating(false);
                }
              }}
            >
              Initialiser le tour de rôle
            </Button>
          </>
        )}
      </View>
    );
  }

  const currentRound = schedule.rounds.find(r => r.status === 'current');

  return (
    <ScrollView
      className="flex-1 bg-gray-50 dark:bg-gray-950"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header Banner */}
      <View className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-6">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-gray-900 dark:text-gray-100 text-base font-semibold flex-1 mr-3">
            {group.name}
          </Text>
          <TouchableOpacity
            onPress={handleShareSchedule}
            className="border border-gray-200 dark:border-gray-700 px-3 py-2 rounded-control flex-row items-center active:bg-gray-50 dark:active:bg-gray-700"
          >
            <Icon name="share-alt" size={14} color={colors.inkMuted} />
            <Text className="text-gray-900 dark:text-gray-100 font-medium text-xs ml-1.5">
              Partager
            </Text>
          </TouchableOpacity>
        </View>

        <View className="flex-row justify-between bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-control p-4">
          <View>
            <Text className="text-gray-600 dark:text-gray-400 text-xs">Cagnotte par tour</Text>
            <Text className="text-gray-900 dark:text-gray-100 text-lg font-semibold tabular-nums">
              {formatMoney(schedule.potAmount, group.currency)}
            </Text>
          </View>
          <View>
            <Text className="text-gray-600 dark:text-gray-400 text-xs">Progression</Text>
            <Text className="text-gray-900 dark:text-gray-100 text-lg font-semibold tabular-nums">
              {currentRound
                ? `Tour ${schedule.currentRoundNumber}/${schedule.totalRounds}`
                : 'Cycle terminé'}
            </Text>
          </View>
          <View>
            <Text className="text-gray-600 dark:text-gray-400 text-xs">Cycle</Text>
            <Text className="text-gray-900 dark:text-gray-100 text-lg font-semibold tabular-nums">
              N° {schedule.cycleNumber}
            </Text>
          </View>
        </View>
      </View>

      {/* Current Round Card */}
      {currentRound && (
        <View className="mx-6 mt-6 bg-white dark:bg-gray-800 rounded-control p-5 border border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center flex-1 mr-2">
              <Text className="text-xs font-medium text-gray-600 dark:text-gray-400 tabular-nums">
                Bénéficiaire actuel (Tour {currentRound.roundNumber})
              </Text>
            </View>
            <Badge variant="default" size="sm">
              En cours
            </Badge>
          </View>

          <View className="flex-row items-center mb-4">
            <View className="w-11 h-11 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-full items-center justify-center mr-3">
              <Icon name="user" size={20} color={colors.inkMuted} />
            </View>
            <View className="flex-1">
              <Text className="text-gray-900 dark:text-gray-50 font-semibold text-lg">
                {currentRound.beneficiaryName}
              </Text>
              <Text className="text-gray-600 dark:text-gray-400 text-xs tabular-nums">
                Versement prévu le : {new Date(currentRound.payoutDate).toLocaleDateString('fr-FR')}
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-gray-900 dark:text-gray-100 font-semibold text-base tabular-nums">
                +{formatMoney(currentRound.potAmount, group.currency)}
              </Text>
            </View>
          </View>

          {isAdmin && (
            <Button onPress={handleAdvanceRound} disabled={updating} variant="primary" size="sm">
              {updating ? 'Mise à jour...' : 'Valider le versement et passer au tour suivant'}
            </Button>
          )}
        </View>
      )}

      {!currentRound && schedule.rounds.every(round => round.status === 'completed') && (
        <View className="mx-6 mt-4 p-5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control">
          <Text className="text-gray-900 dark:text-gray-100 font-semibold mb-3">
            Cycle terminé : tous les versements sont enregistrés.
          </Text>
          {isAdmin && (
            <Button
              disabled={updating}
              onPress={() =>
                Alert.alert(
                  'Nouveau cycle',
                  'Démarrer un nouveau calendrier avec les membres actifs et conserver les versements du cycle précédent ?',
                  [
                    { text: 'Annuler', style: 'cancel' },
                    {
                      text: 'Démarrer',
                      onPress: async () => {
                        setUpdating(true);
                        try {
                          await tontineService.startNextCycle(groupId);
                          await loadSchedule();
                        } catch (error) {
                          Alert.alert('Cycle non créé', getErrorMessage(error));
                        } finally {
                          setUpdating(false);
                        }
                      },
                    },
                  ]
                )
              }
            >
              Démarrer le cycle suivant
            </Button>
          )}
        </View>
      )}
      {/* Full Rotation List */}
      <View className="px-6 mt-6 mb-8">
        <Text
          accessibilityRole="header"
          className="text-gray-900 dark:text-gray-100 text-lg font-semibold mb-4"
        >
          Ordre complet des tours
        </Text>

        <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control overflow-hidden divide-y divide-gray-200 dark:divide-gray-700">
          {schedule.rounds.map((round, index) => {
            const isCompleted = round.status === 'completed';
            const isCurrent = round.status === 'current';

            return (
              <View
                key={round.roundNumber}
                className={`p-4 flex-row items-center justify-between ${
                  isCurrent ? 'bg-primary-50 dark:bg-primary-950' : ''
                }`}
              >
                <View className="flex-row items-center flex-1">
                  <View
                    className={`w-8 h-8 rounded-full items-center justify-center mr-3 border ${
                      isCurrent
                        ? 'border-primary-600 dark:border-primary-400'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    {isCompleted ? (
                      <Icon name="check" size={12} color={colors.success} />
                    ) : (
                      <Text
                        className={`text-xs font-semibold tabular-nums ${
                          isCurrent
                            ? 'text-primary-700 dark:text-primary-400'
                            : 'text-gray-600 dark:text-gray-300'
                        }`}
                      >
                        {round.roundNumber}
                      </Text>
                    )}
                  </View>

                  <View className="flex-1 mr-2">
                    <Text
                      className={`font-semibold text-sm ${
                        isCurrent
                          ? 'text-gray-900 dark:text-gray-50 font-semibold'
                          : 'text-gray-900 dark:text-gray-100'
                      }`}
                    >
                      {round.beneficiaryName}
                    </Text>
                    <Text className="text-xs text-gray-600 dark:text-gray-400 tabular-nums">
                      {new Date(round.payoutDate).toLocaleDateString('fr-FR')} •{' '}
                      {formatMoney(round.potAmount, group.currency)}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center">
                  <View className="mr-2">
                    {isCompleted && (
                      <Badge variant="success" size="sm">
                        Effectué
                      </Badge>
                    )}
                    {isCurrent && (
                      <Badge variant="primary" size="sm">
                        En cours
                      </Badge>
                    )}
                    {!isCompleted && !isCurrent && (
                      <Badge variant="default" size="sm">
                        À venir
                      </Badge>
                    )}
                  </View>

                  {isAdmin && !isCompleted && (
                    <View className="flex-col ml-1">
                      {index > 0 && schedule.rounds[index - 1].status !== 'completed' && (
                        <TouchableOpacity
                          onPress={() => handleMoveRound(index, 'up')}
                          className="p-1"
                          hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
                        >
                          <Icon name="chevron-up" size={12} color={colors.inkMuted} />
                        </TouchableOpacity>
                      )}
                      {index < schedule.rounds.length - 1 && (
                        <TouchableOpacity
                          onPress={() => handleMoveRound(index, 'down')}
                          className="p-1"
                          hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
                        >
                          <Icon name="chevron-down" size={12} color={colors.inkMuted} />
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>
      <View className="px-6 py-4">
        <Text
          accessibilityRole="header"
          className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3"
        >
          Cycles précédents
        </Text>
        {history.length === 0 && (
          <Text className="text-gray-600 dark:text-gray-400">Aucun cycle archivé.</Text>
        )}
        {history.map(cycle => (
          <View
            key={cycle.cycleNumber}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-4 mb-3"
          >
            <Text className="font-semibold text-gray-900 dark:text-gray-100">
              Cycle {cycle.cycleNumber}
            </Text>
            {cycle.rounds.map(round => (
              <Text
                key={round.roundId}
                className="text-gray-600 dark:text-gray-300 mt-2 tabular-nums"
              >
                Tour {round.roundNumber} — {round.beneficiaryName} :{' '}
                {formatMoney(round.potAmount, group.currency)}
                {round.paidAt
                  ? ` — versé le ${new Date(round.paidAt).toLocaleDateString('fr-FR')}`
                  : ''}
              </Text>
            ))}
          </View>
        ))}
        {hasMoreHistory && (
          <Button
            title="Charger les cycles précédents"
            disabled={updating}
            onPress={async () => {
              setUpdating(true);
              try {
                const cycles = await tontineService.getCycleHistory(groupId, historyPage + 1);
                setHistory(previous => [...previous, ...cycles]);
                setHistoryPage(previous => previous + 1);
                setHasMoreHistory(cycles.length === 20);
              } catch (error) {
                Alert.alert('Erreur', getErrorMessage(error));
              } finally {
                setUpdating(false);
              }
            }}
          />
        )}
      </View>
    </ScrollView>
  );
}
