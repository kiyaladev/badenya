import { useReadOnlyDemo } from '@/store/useReadOnlyDemo';
import { searchKey, formatMoney } from '@/utils/format';
import { Alert } from '@/services/dialog.service';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, TextInput } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGroupStore } from '@/store/groupStore';
import GroupCard from '@/components/GroupCard';
import groupService, { type Group, type GroupType } from '@/services/group.service';
import { getErrorMessage } from '@/utils/errorHandler';
import { Icon, Loading, Badge } from '@/components/ui';
import { getFrequencyLabel, getGroupTypeLabel } from '@/constants/labels';
import { useThemeStore } from '@/store/themeStore';

interface PublicCommunityGroup {
  id: string;
  name: string;
  type: GroupType;
  description: string;
  membersCount: number;
  membershipStatus?: Group['membershipStatus'];
  contributionAmount: number;
  currency: string;
  frequency: Group['frequency'];
}

const searchIconStyle = { marginRight: 8 };

type GroupFilter = 'all' | 'tontine' | 'association' | 'other';
const GROUP_FILTERS: Array<{ value: GroupFilter; label: string }> = [
  { value: 'all', label: 'Tous' },
  { value: 'tontine', label: 'Tontines' },
  { value: 'association', label: 'Associations' },
  { value: 'other', label: 'Autres' },
];

const matchesGroupFilter = (type: GroupType, filter: GroupFilter) =>
  filter === 'all' ||
  type === filter ||
  (filter === 'other' && type !== 'tontine' && type !== 'association');

export default function GroupsScreen() {
  const [publicGroups, setPublicGroups] = useState<PublicCommunityGroup[]>([]);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'my_groups' | 'discover'>('my_groups');
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<GroupFilter>('all');
  const [inviteCode, setInviteCode] = useState('');
  const [joinedGroupIds, setJoinedGroupIds] = useState<Set<string>>(new Set());

  const readOnly = useReadOnlyDemo();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeStore(state => state.colors);

  const { groups, isLoading, fetchGroups } = useGroupStore();

  const discover = () => {
    setDiscoveryError(null);
    return groupService
      .discover()
      .then(groups =>
        setPublicGroups(
          groups.map(group => ({
            id: group._id,
            name: group.name,
            type: group.type,
            description: group.description || '',
            membershipStatus: group.membershipStatus,
            membersCount: group.memberCount ?? group.members.length,
            contributionAmount: group.contributionAmount,
            currency: group.currency,
            frequency: group.contributionSettings?.frequency ?? group.frequency,
          }))
        )
      )
      .catch(error => setDiscoveryError(getErrorMessage(error, 'Découverte indisponible')));
  };

  useEffect(() => {
    void fetchGroups();
    void discover();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchGroups(), discover()]);
    setJoinedGroupIds(new Set());
    setRefreshing(false);
  };

  const handleJoinByCode = async () => {
    if (!inviteCode.trim()) return Alert.alert('Code requis', 'Veuillez saisir un code.');
    try {
      const result = await groupService.joinByCode(inviteCode.trim().toUpperCase());
      Alert.alert(
        result.status === 'active' ? 'Groupe rejoint' : 'Demande envoyée',
        result.status === 'active'
          ? 'Vous êtes membre du groupe.'
          : 'Un administrateur doit approuver votre demande.'
      );
      setInviteCode('');
      setJoinedGroupIds(previous => new Set(previous).add(result.groupId));
      await fetchGroups();
    } catch (error) {
      Alert.alert('Adhésion impossible', getErrorMessage(error));
    }
  };

  const handleRequestJoinPublicGroup = async (group: PublicCommunityGroup) => {
    if (
      readOnly ||
      group.membershipStatus ||
      groups.some(g => g._id === group.id) ||
      joinedGroupIds.has(group.id)
    )
      return;
    try {
      const result = await groupService.join(group.id);
      setJoinedGroupIds(previous => new Set(previous).add(group.id));
      Alert.alert(
        result.status === 'active' ? 'Groupe rejoint' : 'Demande envoyée',
        result.status === 'active'
          ? 'Vous êtes membre du groupe.'
          : 'Votre demande attend une approbation.'
      );
      await fetchGroups();
    } catch (error) {
      Alert.alert('Adhésion impossible', getErrorMessage(error));
    }
  };

  const query = searchKey(searchQuery);
  const filteredGroups = groups.filter(group => {
    const matchesSearch =
      searchKey(group.name).includes(query) || searchKey(group.description ?? '').includes(query);
    const matchesFilter = matchesGroupFilter(group.type, selectedFilter);
    return matchesSearch && matchesFilter;
  });

  const filteredPublicGroups = publicGroups.filter(
    group => searchKey(group.name).includes(query) || searchKey(group.description).includes(query)
  );

  return (
    <View className="flex-1 bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <View
        className="bg-white dark:bg-gray-800 px-6 pb-2 border-b border-gray-200 dark:border-gray-700"
        style={{ paddingTop: insets.top + 16 }}
      >
        <View className="flex-row flex-wrap gap-2 items-center justify-between mb-3">
          <Text
            accessibilityRole="header"
            className="text-2xl font-semibold text-gray-900 dark:text-gray-100"
          >
            Mes groupes
          </Text>
          {!readOnly && (
            <TouchableOpacity
              onPress={() => router.push('/(screens)/create-group')}
              accessibilityRole="button"
              accessibilityLabel="Créer un groupe"
              className="flex-row items-center px-3 py-2 rounded-control border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            >
              <Icon name="plus" size={14} color={colors.inkMuted} />
              <Text className="text-gray-900 dark:text-gray-100 font-semibold text-sm ml-1.5">
                Créer
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Top Segmented Tabs */}
        <View className="flex-row bg-gray-100 dark:bg-gray-700 p-1 rounded-control mb-3">
          <TouchableOpacity
            onPress={() => setActiveTab('my_groups')}
            className={`flex-1 py-2 rounded-control items-center ${
              activeTab === 'my_groups' ? 'bg-white dark:bg-gray-800' : ''
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                activeTab === 'my_groups'
                  ? 'text-primary-700 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Mes groupes ({groups.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('discover')}
            className={`flex-1 py-2 rounded-control items-center ${
              activeTab === 'discover' ? 'bg-white dark:bg-gray-800' : ''
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                activeTab === 'discover'
                  ? 'text-primary-700 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Découvrir
            </Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-control mb-2">
          <Icon name="search" size={16} color={colors.inkMuted} style={searchIconStyle} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={
              activeTab === 'my_groups'
                ? 'Rechercher parmi mes groupes...'
                : 'Rechercher un groupe public...'
            }
            placeholderTextColor={colors.placeholder}
            className="flex-1 text-sm text-gray-900 dark:text-gray-100 py-1"
          />
        </View>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {activeTab === 'my_groups' ? (
          <>
            {/* Group Categories */}
            <View className="px-6 mt-4">
              <View className="flex-row flex-wrap gap-2">
                {GROUP_FILTERS.map(filter => {
                  const active = selectedFilter === filter.value;
                  return (
                    <TouchableOpacity
                      key={filter.value}
                      className={`px-3 py-3 rounded-control border ${active ? 'border-primary-600 bg-primary-50 dark:border-primary-400 dark:bg-primary-950' : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'}`}
                      onPress={() => setSelectedFilter(filter.value)}
                    >
                      <Text
                        className={`font-medium ${active ? 'text-primary-700 dark:text-primary-400' : 'text-gray-700 dark:text-gray-200'}`}
                      >
                        {filter.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Groups List */}
            <View className="px-6 mt-6 mb-8">
              {isLoading && !refreshing ? (
                <Loading />
              ) : filteredGroups.length === 0 ? (
                /* Empty State */
                <View className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-control p-8 items-center">
                  <Icon name="users" size={40} color={colors.inkMuted} />
                  <Text
                    accessibilityRole="header"
                    className="text-gray-900 dark:text-gray-100 text-lg font-semibold mt-3 mb-2"
                  >
                    {searchQuery ? 'Aucun groupe trouvé' : 'Aucun groupe'}
                  </Text>
                  <Text className="text-gray-600 dark:text-gray-300 text-sm text-center mb-6">
                    {searchQuery
                      ? 'Essayez une autre recherche'
                      : "Commencez par créer votre premier groupe d'épargne ou explorez la communauté"}
                  </Text>
                  {!searchQuery && !readOnly && (
                    <TouchableOpacity
                      className="bg-primary-600 px-6 py-3 rounded-control flex-row items-center"
                      onPress={() => router.push('/(screens)/create-group')}
                    >
                      <Icon name="plus" size={14} color={colors.onAccent} />
                      <Text className="text-white text-base font-semibold ml-2">
                        Créer un groupe
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                /* Groups List */
                filteredGroups.map(group => <GroupCard key={group._id} group={group} />)
              )}
            </View>
          </>
        ) : (
          /* Discover & Join Screen */
          <View className="px-6 mt-4 mb-8">
            {!readOnly && (
              <View className="bg-white dark:bg-gray-800 p-5 rounded-control border border-gray-200 dark:border-gray-700 mb-6">
                <View className="flex-row items-center mb-2">
                  <Icon name="key" size={14} color={colors.inkMuted} style={searchIconStyle} />
                  <Text className="text-gray-900 dark:text-gray-100 font-semibold text-base">
                    Rejoindre avec un code
                  </Text>
                </View>
                <Text className="text-gray-600 dark:text-gray-300 text-xs mb-3">
                  Vous avez reçu un code d'invitation d'un proche ou d'un collègue ?
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  <TextInput
                    accessibilityLabel="Code d’invitation"
                    value={inviteCode}
                    onChangeText={setInviteCode}
                    placeholder="Ex: 8F2A9C"
                    placeholderTextColor={colors.placeholder}
                    autoCapitalize="characters"
                    className="grow shrink basis-36 min-w-0 bg-white dark:bg-gray-800 px-3 py-2.5 rounded-control text-sm font-semibold uppercase text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700"
                  />
                  <TouchableOpacity
                    onPress={handleJoinByCode}
                    accessibilityRole="button"
                    className="bg-primary-600 grow px-4 py-3 rounded-control items-center justify-center"
                  >
                    <Text className="text-white font-semibold text-sm">Valider</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            {/* Public Community Groups List */}
            <View className="flex-row flex-wrap gap-2 items-center justify-between mb-4">
              <Text
                accessibilityRole="header"
                className="text-gray-900 dark:text-gray-100 text-lg font-semibold"
              >
                Groupes publics actifs
              </Text>
              <Badge variant="default" size="sm">
                Communauté
              </Badge>
            </View>

            <View className="space-y-4">
              {discoveryError && (
                <Text accessibilityRole="alert" className="text-danger dark:text-danger-dark mb-4">
                  {discoveryError}
                </Text>
              )}
              {!discoveryError && filteredPublicGroups.length === 0 && (
                <Text className="text-gray-600 dark:text-gray-300 mb-4">
                  {query ? 'Aucun groupe public trouvé.' : 'Aucun groupe public disponible.'}
                </Text>
              )}
              {filteredPublicGroups.map(pGroup => {
                const member =
                  groups.some(group => group._id === pGroup.id) ||
                  pGroup.membershipStatus === 'active';
                const status = member
                  ? 'Déjà membre'
                  : pGroup.membershipStatus === 'suspended'
                    ? 'Adhésion suspendue'
                    : pGroup.membershipStatus === 'pending' || joinedGroupIds.has(pGroup.id)
                      ? 'Demande envoyée'
                      : readOnly
                        ? 'Lecture seule'
                        : null;
                return (
                  <View
                    key={pGroup.id}
                    className="bg-white dark:bg-gray-800 p-5 rounded-control border border-gray-200 dark:border-gray-700 mb-4"
                  >
                    <View className="mb-2">
                      <Badge variant="default" size="sm">
                        {getGroupTypeLabel(pGroup.type)}
                      </Badge>
                    </View>

                    <Text
                      accessibilityRole="header"
                      className="text-gray-900 dark:text-gray-50 font-semibold text-base mb-1"
                    >
                      {pGroup.name}
                    </Text>
                    <Text className="text-gray-600 dark:text-gray-300 text-xs leading-relaxed mb-3">
                      {pGroup.description}
                    </Text>

                    <View className="flex-row flex-wrap gap-2 justify-between bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 p-3 rounded-control mb-3">
                      <View>
                        <Text className="text-gray-600 dark:text-gray-400 text-xs">Cotisation</Text>
                        <Text className="text-gray-900 dark:text-gray-100 font-semibold text-sm tabular-nums">
                          {formatMoney(pGroup.contributionAmount, pGroup.currency)}
                        </Text>
                      </View>
                      <View>
                        <Text className="text-gray-600 dark:text-gray-400 text-xs">Fréquence</Text>
                        <Text className="text-gray-900 dark:text-gray-100 font-semibold text-sm">
                          {getFrequencyLabel(pGroup.frequency)}
                        </Text>
                      </View>
                      <View>
                        <Text className="text-gray-600 dark:text-gray-400 text-xs">Membres</Text>
                        <Text className="text-gray-900 dark:text-gray-100 font-semibold text-sm tabular-nums">
                          {pGroup.membersCount} personne{pGroup.membersCount > 1 ? 's' : ''}
                        </Text>
                      </View>
                    </View>

                    {status ? (
                      <Text className="text-center text-gray-700 dark:text-gray-200 text-sm font-medium">
                        {status}
                      </Text>
                    ) : (
                      <TouchableOpacity
                        accessibilityRole="button"
                        onPress={() => handleRequestJoinPublicGroup(pGroup)}
                        className="py-3 rounded-control flex-row items-center justify-center bg-primary-600 active:bg-primary-700"
                      >
                        <Icon name="user-plus" size={14} color={colors.onAccent} />
                        <Text className="text-white font-semibold text-sm ml-2">
                          Demander à rejoindre
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
