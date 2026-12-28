import { useReadOnlyDemo } from '@/store/useReadOnlyDemo';
import { Alert } from '@/services/dialog.service';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useProposalStore } from '@/store/proposalStore';
import { Icon, Loading } from '@/components/ui';
import VoteCard from '@/components/VoteCard';
import { useThemeStore } from '@/store/themeStore';

export default function ProposalsScreen() {
  const readOnly = useReadOnlyDemo();
  const router = useRouter();
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const [refreshing, setRefreshing] = useState(false);
  const colors = useThemeStore(state => state.colors);

  const { proposals, isLoading, fetchGroupProposals } = useProposalStore();

  useEffect(() => {
    if (groupId) {
      loadProposals();
    }
  }, [groupId]);

  const loadProposals = async () => {
    try {
      await fetchGroupProposals(groupId!);
    } catch {
      Alert.alert('Erreur', 'Impossible de charger les propositions');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProposals();
    setRefreshing(false);
  };

  if (isLoading && proposals.length === 0) {
    return <Loading />;
  }

  return (
    <ScrollView
      className="flex-1 bg-gray-50 dark:bg-gray-950"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View className="px-4 mt-4">
        {!readOnly && (
          <TouchableOpacity
            className="bg-primary-600 active:bg-primary-700 py-3 rounded-control mb-4"
            onPress={() => router.push(`/(screens)/create-proposal?groupId=${groupId}`)}
          >
            <Text className="text-white text-center font-semibold">+ Créer une proposition</Text>
          </TouchableOpacity>
        )}
        {/* Proposals List */}
        {proposals.length === 0 ? (
          <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-8 items-center">
            <Icon name="file-text-o" size={40} color={colors.inkMuted} />
            <Text
              accessibilityRole="header"
              className="text-gray-900 dark:text-gray-100 text-lg font-semibold mt-3 mb-2"
            >
              Aucune proposition
            </Text>
            <Text className="text-gray-600 dark:text-gray-300 text-sm text-center mb-6">
              Les propositions de dépenses apparaîtront ici
            </Text>
          </View>
        ) : (
          <View className="mb-4">
            {proposals.map(proposal => (
              <VoteCard key={proposal._id} proposal={proposal} />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
