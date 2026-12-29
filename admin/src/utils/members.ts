import type { GroupMember } from '../services/adminService';

/** Seuls les membres au statut actif comptent dans les effectifs du groupe. */
export const isActiveMember = (member: Pick<GroupMember, 'status'>): boolean =>
  !member.status || member.status === 'active';

export const getActiveMembers = (members: GroupMember[] | undefined): GroupMember[] =>
  (members || []).filter(isActiveMember);

export const getActiveMemberCount = (members: GroupMember[] | undefined): number =>
  getActiveMembers(members).length;
