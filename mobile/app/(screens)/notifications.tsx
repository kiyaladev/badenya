import { useReadOnlyDemo } from '@/store/useReadOnlyDemo';
import { Alert } from '@/services/dialog.service';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useState, useEffect } from 'react';
import { useNotificationStore } from '@/store/notificationStore';
import NotificationItem from '@/components/NotificationItem';
import { Icon, Loading } from '@/components/ui';
import { useThemeStore } from '@/store/themeStore';

export default function NotificationsScreen() {
  const readOnly = useReadOnlyDemo();
  const [refreshing, setRefreshing] = useState(false);
  const colors = useThemeStore(state => state.colors);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const {
    notifications,
    unreadCount,
    isLoading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotificationStore();

  useEffect(() => {
    loadNotifications();
  }, [filter]);

  const loadNotifications = async () => {
    await fetchNotifications(filter === 'unread');
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    await markAllAsRead();
  };

  const handleMarkAsRead = async (id: string) => {
    await markAsRead(id);
  };

  const handleDelete = async (id: string) => {
    Alert.alert(
      'Supprimer la notification',
      'Voulez-vous vraiment supprimer cette notification ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteNotification(id);
          },
        },
      ]
    );
  };

  if (isLoading && notifications.length === 0) {
    return <Loading />;
  }

  const displayedNotifications =
    filter === 'unread' ? notifications.filter(n => !n.isRead) : notifications;

  return (
    <View className="flex-1 bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <View className="bg-white dark:bg-gray-800 px-6 pt-4 pb-4 border-b border-gray-200 dark:border-gray-700">
        <View className="flex-row justify-between items-center mb-3">
          <View>
            {unreadCount > 0 && (
              <Text className="text-gray-600 dark:text-gray-300 text-sm tabular-nums">
                {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
              </Text>
            )}
          </View>
          {!readOnly && unreadCount > 0 && (
            <TouchableOpacity onPress={handleMarkAllAsRead}>
              <Text className="text-primary-600 dark:text-primary-400 text-sm font-medium">
                Tout marquer lu
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Tabs */}
        <View className="flex-row">
          <TouchableOpacity
            onPress={() => setFilter('all')}
            className={`flex-1 py-2 border-b-2 ${
              filter === 'all' ? 'border-primary-600 dark:border-primary-400' : 'border-transparent'
            }`}
          >
            <Text
              className={`text-center font-medium ${
                filter === 'all'
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              Toutes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilter('unread')}
            className={`flex-1 py-2 border-b-2 ${
              filter === 'unread'
                ? 'border-primary-600 dark:border-primary-400'
                : 'border-transparent'
            }`}
          >
            <Text
              className={`text-center font-medium ${
                filter === 'unread'
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              Non lues {unreadCount > 0 && `(${unreadCount})`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {displayedNotifications.length > 0 ? (
          <View className="px-4 pt-4">
            {displayedNotifications.map(notification => (
              <NotificationItem
                key={notification._id}
                notification={notification}
                onMarkAsRead={readOnly ? undefined : handleMarkAsRead}
                onDelete={readOnly ? undefined : handleDelete}
              />
            ))}
          </View>
        ) : (
          /* Empty State */
          <View className="px-6 mt-12">
            <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-8 items-center">
              <Icon name="bell" size={40} color={colors.inkMuted} />
              <Text
                accessibilityRole="header"
                className="text-gray-900 dark:text-gray-100 text-lg font-semibold mt-3 mb-2"
              >
                {filter === 'unread' ? 'Aucune notification non lue' : 'Aucune notification'}
              </Text>
              <Text className="text-gray-600 dark:text-gray-300 text-sm text-center">
                {filter === 'unread'
                  ? 'Toutes vos notifications ont été lues'
                  : 'Vos notifications apparaîtront ici'}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
