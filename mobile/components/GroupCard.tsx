import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeStore } from '@/store/themeStore';
import { getActiveMemberCount, type Group } from '@/services/group.service';
import { GROUP_TYPE_ICONS, getGroupTypeLabel } from '@/constants/labels';
import { Icon } from '@/components/ui';
import { tabularNums } from '@/constants/Theme';

interface GroupCardProps {
  group: Group;
}

function GroupCard({ group }: GroupCardProps) {
  const router = useRouter();
  const colors = useThemeStore(state => state.colors);

  const cardStyle: ViewStyle = {
    backgroundColor: colors.card,
    borderRadius: 6,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  };

  const headerStyle = {
    flexWrap: 'wrap' as const,
    gap: 8,
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-start' as const,
    marginBottom: 14,
  };
  const headerContentStyle = {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 185,
    minWidth: 0,
  };
  // Icône du type en ink-muted, sans tuile colorée (charte).
  const iconContainerStyle = {
    width: 24,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    marginRight: 12,
  };
  const titleContainerStyle = { flex: 1, minWidth: 0 };
  const titleStyle = {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.text,
    marginBottom: 2,
  };
  const descriptionStyle = { fontSize: 13, color: colors.textSecondary };
  // Le type est un badge neutre (canvas + ink-muted).
  const badgeStyle = {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: colors.canvas,
    borderWidth: 1,
    borderColor: colors.border,
  };
  const badgeTextStyle = {
    fontSize: 12,
    fontWeight: '500' as const,
    color: colors.inkMuted,
  };
  const statsStyle = {
    flexWrap: 'wrap' as const,
    gap: 8,
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  };
  const statsLabelStyle = {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
    fontWeight: '500' as const,
  };
  const balanceStyle = {
    fontSize: 18,
    fontWeight: '600' as const,
    color: colors.text,
    ...tabularNums,
  };
  const currencyStyle = { fontSize: 12, fontWeight: '500' as const, color: colors.textSecondary };
  const membersColumnStyle = { alignItems: 'center' as const };
  const membersHeaderStyle = {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: 4,
  };
  const membersIconStyle = { marginRight: 4 };
  const membersCountStyle = {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.text,
    ...tabularNums,
  };
  const contributionColumnStyle = { alignItems: 'flex-end' as const };
  const contributionValueStyle = {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.text,
    ...tabularNums,
  };

  return (
    <TouchableOpacity
      style={cardStyle}
      onPress={() => router.push(`/(screens)/group-details?id=${group._id}`)}
      activeOpacity={0.7}
    >
      {/* Header */}
      <View style={headerStyle}>
        <View style={headerContentStyle}>
          {/* Group Icon */}
          <View style={iconContainerStyle}>
            <Icon
              name={GROUP_TYPE_ICONS[group.type] ?? 'users'}
              size={20}
              color={colors.inkMuted}
            />
          </View>
          <View style={titleContainerStyle}>
            <Text style={titleStyle} accessibilityRole="header">
              {group.name}
            </Text>
            {group.description && (
              <Text style={descriptionStyle} numberOfLines={2}>
                {group.description}
              </Text>
            )}
          </View>
        </View>

        {/* Badge */}
        <View style={badgeStyle}>
          <Text style={badgeTextStyle}>{getGroupTypeLabel(group.type)}</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={statsStyle}>
        <View>
          <Text style={statsLabelStyle}>Solde</Text>
          <Text style={balanceStyle}>
            {group.balance.toLocaleString('fr-FR')}{' '}
            <Text style={currencyStyle}>{group.currency}</Text>
          </Text>
        </View>

        <View style={membersColumnStyle}>
          <View style={membersHeaderStyle}>
            <Icon name="users" size={10} color={colors.textSecondary} style={membersIconStyle} />
            <Text style={statsLabelStyle}>Membres</Text>
          </View>
          <Text style={membersCountStyle}>{getActiveMemberCount(group.members)}</Text>
        </View>

        <View style={contributionColumnStyle}>
          <Text style={statsLabelStyle}>Cotisation</Text>
          <Text style={contributionValueStyle}>
            {group.contributionAmount.toLocaleString('fr-FR')}{' '}
            <Text style={currencyStyle}>{group.currency}</Text>
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default React.memo(GroupCard);
