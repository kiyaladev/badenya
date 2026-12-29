import type { Proposal } from '@/services/proposal.service';

export const proposalStatuses = {
  pending: { label: 'En cours', tone: 'warning' },
  approved: { label: 'Approuvée', tone: 'success' },
  rejected: { label: 'Rejetée', tone: 'danger' },
  expired: { label: 'Expirée', tone: 'neutral' },
  executed: { label: 'Exécutée', tone: 'success' },
} as const;

// A closed proposal can have certified totals without the individual ballots.
export function voteSummary({ result, votes }: Pick<Proposal, 'result' | 'votes'>) {
  const ballots = votes || [];
  if (result && typeof result.totalVotes === 'number' && (result.totalVotes > 0 || ballots.length === 0))
    return result;
  return {
    totalVotes: ballots.length,
    votesFor: ballots.filter(v => v.decision === 'for').length,
    votesAgainst: ballots.filter(v => v.decision === 'against').length,
    votesAbstain: ballots.filter(v => v.decision === 'abstain').length,
    participationRate: undefined,
  };
}
