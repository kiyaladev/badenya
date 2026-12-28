import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useState, useEffect } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useGroupStore } from '@/store/groupStore';
import { Icon, Loading } from '@/components/ui';
import transactionService, { Transaction } from '@/services/transaction.service';
import { getErrorMessage } from '@/utils/errorHandler';
import TransactionItem from '@/components/TransactionItem';
import { useThemeStore } from '@/store/themeStore';

export default function TransactionsScreen() {
  const colors = useThemeStore(state => state.colors);
  const { groupId: queryGroupId } = useLocalSearchParams<{ groupId?: string }>();
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(queryGroupId || null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'all' | 'contributions' | 'expenses'>('all');

  const PAGE_SIZE = 15;
  const [pageTransactions, setPageTransactions] = useState<Transaction[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [pageLoading, setPageLoading] = useState(false);

  const { groups, fetchGroups } = useGroupStore();

  useEffect(() => {
    if (queryGroupId) {
      setSelectedGroupId(queryGroupId);
    }
  }, [queryGroupId]);

  useEffect(() => {
    fetchGroups();
  }, []);
  useEffect(() => {
    loadTransactions();
  }, [selectedGroupId, selectedTab]);
  const loadTransactions = async (nextPage = 1) => {
    setPageLoading(true);
    setFetchError(null);
    try {
      const data = await transactionService.getTransactionPage({
        page: nextPage,
        limit: PAGE_SIZE,
        groupId: selectedGroupId || undefined,
        type:
          selectedTab === 'contributions'
            ? 'contribution'
            : selectedTab === 'expenses'
              ? 'expense'
              : undefined,
      });
      setPageTransactions(previous =>
        nextPage === 1 ? data.transactions : [...previous, ...data.transactions]
      );
      setPage(nextPage);
      setPages(data.pages);
      setTotal(data.total);
    } catch (error) {
      setFetchError(getErrorMessage(error));
    } finally {
      setPageLoading(false);
    }
  };
  const transactions = pageTransactions;

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTransactions();
    setRefreshing(false);
  };

  const handleTabChange = (tab: 'all' | 'contributions' | 'expenses') => setSelectedTab(tab);

  const selectedGroup = groups.find(g => g._id === selectedGroupId);

  const hasMore = page < pages;

  if (pageLoading && transactions.length === 0 && !fetchError) {
    return <Loading />;
  }

  return (
    <View className="flex-1 bg-gray-50 dark:bg-gray-950">
      {fetchError && (
        <Text accessibilityRole="alert" className="text-danger dark:text-danger-dark p-4">
          {fetchError}
        </Text>
      )}
      {/* Header */}
      <View className="bg-white dark:bg-gray-800 px-6 pt-4 pb-4 border-b border-gray-200 dark:border-gray-700">
        {selectedGroupId && (
          <View className="flex-row max-w-full items-center bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-badge px-3 py-1.5 self-start mb-3">
            <Icon name="users" size={12} color={colors.inkMuted} />
            <Text className="shrink text-xs font-semibold text-gray-700 dark:text-gray-200 ml-1.5 mr-2">
              {selectedGroup ? selectedGroup.name : 'Groupe filtré'}
            </Text>
            <TouchableOpacity
              onPress={() => setSelectedGroupId(null)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon name="times" size={13} color={colors.inkMuted} />
            </TouchableOpacity>
          </View>
        )}

        {/* Filter Tabs */}
        <View className="flex-row">
          <TouchableOpacity
            onPress={() => handleTabChange('all')}
            className={`flex-1 py-3 border-b-2 ${
              selectedTab === 'all'
                ? 'border-primary-600 dark:border-primary-400'
                : 'border-transparent'
            }`}
          >
            <Text
              className={`text-center font-medium ${
                selectedTab === 'all'
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              Toutes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleTabChange('contributions')}
            className={`flex-1 py-3 border-b-2 ${
              selectedTab === 'contributions'
                ? 'border-primary-600 dark:border-primary-400'
                : 'border-transparent'
            }`}
          >
            <Text
              className={`text-center font-medium ${
                selectedTab === 'contributions'
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              Cotisations
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleTabChange('expenses')}
            className={`flex-1 py-3 border-b-2 ${
              selectedTab === 'expenses'
                ? 'border-primary-600 dark:border-primary-400'
                : 'border-transparent'
            }`}
          >
            <Text
              className={`text-center font-medium ${
                selectedTab === 'expenses'
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              Dépenses
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Transactions List */}
        {transactions.length > 0 ? (
          <View className="mt-6 mb-6">
            <View className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
              {transactions.map(transaction => (
                <TransactionItem key={transaction._id} transaction={transaction} />
              ))}
            </View>
            {hasMore && (
              <TouchableOpacity
                disabled={pageLoading}
                onPress={() => loadTransactions(page + 1)}
                className="mx-6 mt-4 py-3.5 bg-white dark:bg-gray-800 rounded-control border border-gray-200 dark:border-gray-700 items-center justify-center flex-row active:bg-gray-50"
              >
                <Icon name="chevron-down" size={14} color={colors.accent} />
                <Text className="text-primary-600 dark:text-primary-400 font-semibold ml-2 text-sm tabular-nums">
                  Afficher plus de transactions ({Math.max(0, total - pageTransactions.length)}{' '}
                  restantes)
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View className="px-6 mt-6">
            <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-8 items-center">
              <Icon name="exchange" size={40} color={colors.inkMuted} />
              <Text
                accessibilityRole="header"
                className="text-gray-900 dark:text-gray-100 text-lg font-semibold mt-3 mb-2"
              >
                Aucune transaction
              </Text>
              <Text className="text-gray-600 dark:text-gray-300 text-sm text-center mb-6">
                {selectedTab === 'all'
                  ? 'Vos transactions apparaîtront ici'
                  : selectedTab === 'contributions'
                    ? 'Aucune cotisation pour le moment'
                    : 'Aucune dépense pour le moment'}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
