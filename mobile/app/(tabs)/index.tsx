import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGroupStore } from '@/store/groupStore';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import GroupCard from '@/components/GroupCard';
import { Loading, EmptyState, Avatar, Icon } from '@/components/ui';
import { useThemeStore } from '@/store/themeStore';

export default function HomeScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeStore(state => state.colors);

  const { groups, isLoading, fetchGroups } = useGroupStore();
  const { user } = useAuthStore();
  const { unreadCount, fetchNotifications } = useNotificationStore();

  useEffect(() => {
    fetchGroups();
    fetchNotifications();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchGroups(), fetchNotifications()]);
    setRefreshing(false);
  };

  return (
    <ScrollView
      className="flex-1 bg-gray-50 dark:bg-gray-950"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      showsVerticalScrollIndicator={false}
    >
      <View
        className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-5 pb-5"
        style={{ paddingTop: insets.top + 16 }}
      >
        <View className="flex-row items-center">
          <View className="flex-1">
            <Text className="text-gray-600 dark:text-gray-300 text-base">Bonjour</Text>
            <Text
              accessibilityRole="header"
              className="text-gray-900 dark:text-gray-100 text-2xl font-semibold"
            >
              {user?.fullName || 'Utilisateur'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(screens)/notifications')}
            accessibilityLabel={`Notifications${unreadCount ? `, ${unreadCount} non lues` : ''}`}
            className="mr-4 p-2"
          >
            <Icon name="bell" size={22} color={colors.inkMuted} />
            {unreadCount > 0 && (
              <View className="absolute top-0 right-0 bg-primary-600 rounded-full min-w-[18px] h-[18px] items-center justify-center px-1">
                <Text className="text-white text-[10px] font-semibold tabular-nums">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} activeOpacity={0.8}>
            <Avatar name={user?.fullName || 'User'} imageUrl={user?.avatar?.url} size="lg" />
          </TouchableOpacity>
        </View>
      </View>

      <View className="px-5 mt-6 mb-6">
        <View className="flex-row items-center justify-between mb-3">
          <Text
            accessibilityRole="header"
            className="text-lg font-semibold text-gray-900 dark:text-gray-100"
          >
            Mes groupes
          </Text>
          {groups.length > 3 && (
            <TouchableOpacity onPress={() => router.push('/(tabs)/groups')}>
              <Text className="text-primary-600 dark:text-primary-400 font-medium py-2">
                Voir tout
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {isLoading && !refreshing ? (
          <Loading />
        ) : groups.length === 0 ? (
          <EmptyState
            icon="users"
            title="Aucun groupe"
            description="Créez ou rejoignez un groupe pour commencer à épargner ensemble"
            actionLabel="Créer ou rejoindre un groupe"
            onAction={() => router.push('/(tabs)/groups')}
          />
        ) : (
          <>
            {groups.slice(0, 3).map(group => (
              <GroupCard key={group._id} group={group} />
            ))}
            <TouchableOpacity
              className="mt-2 flex-row items-center justify-center rounded-control bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 active:bg-gray-50 p-4"
              onPress={() => router.push('/(tabs)/groups')}
            >
              <Icon name="plus" size={14} color={colors.inkMuted} />
              <Text className="ml-2 text-gray-900 dark:text-gray-100 font-semibold">
                Créer ou rejoindre un groupe
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
}
