import api from '../api';
import tontineService, { type TontineSchedule } from '../tontine.service';
import transactionService from '../transaction.service';
import groupService, { normalizeGroup, getActiveMemberCount } from '../group.service';

jest.mock('../api', () => ({
  __esModule: true,
  default: { get: jest.fn(), put: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));

const schedule: TontineSchedule = {
  groupId: 'g1',
  cycleNumber: 1,
  totalRounds: 3,
  currentRoundNumber: 2,
  contributionAmount: 1000,
  potAmount: 3000,
  frequency: 'monthly',
  revision: 1,
  updatedAt: '2026-01-01',
  rounds: [
    {
      roundId: 'r1',
      roundNumber: 1,
      beneficiaryId: 'a',
      beneficiaryName: 'A',
      payoutDate: '2026-01-01',
      potAmount: 3000,
      status: 'completed',
    },
    {
      roundId: 'r2',
      roundNumber: 2,
      beneficiaryId: 'b',
      beneficiaryName: 'B',
      payoutDate: '2026-03-01',
      potAmount: 3000,
      status: 'current',
    },
    {
      roundId: 'r3',
      roundNumber: 3,
      beneficiaryId: 'c',
      beneficiaryName: 'C',
      payoutDate: '2026-04-01',
      potAmount: 3000,
      status: 'upcoming',
    },
  ],
};

describe('Rafraîchissement financier et tontine', () => {
  beforeEach(() => jest.resetAllMocks());

  it('réorganise les bénéficiaires sans inverser les dates', async () => {
    (api.get as jest.Mock).mockResolvedValue({ data: { data: { schedule } } });
    (api.put as jest.Mock).mockResolvedValue({ data: { data: { schedule } } });
    const reordered = [schedule.rounds[0], schedule.rounds[2], schedule.rounds[1]];
    await tontineService.reorderRounds('g1', reordered);
    const payload = (api.put as jest.Mock).mock.calls[0][1];
    expect(payload.rounds.map((r: { beneficiaryId: string }) => r.beneficiaryId)).toEqual([
      'a',
      'c',
      'b',
    ]);
    expect(payload.rounds.map((r: { payoutDate: string }) => r.payoutDate)).toEqual([
      '2026-01-01',
      '2026-03-01',
      '2026-04-01',
    ]);
    expect(payload.currentRoundNumber).toBe(3);
  });

  it('remonte le solde du groupe renvoyé après décaissement', async () => {
    (api.get as jest.Mock).mockResolvedValue({ data: { data: { schedule } } });
    (api.post as jest.Mock).mockResolvedValue({
      data: {
        data: {
          schedule: { ...schedule, currentRoundNumber: 3 },
          group: {
            _id: 'g1',
            balance: 12000,
            currency: 'XOF',
            stats: { totalContributions: 30000, totalExpenses: 18000 },
          },
        },
      },
    });
    const result = await tontineService.advanceToNextRound('g1');
    expect(result.schedule?.currentRoundNumber).toBe(3);
    expect(result.group).toMatchObject({ balance: 12000, currency: 'XOF' });
  });

  it('remonte le solde du groupe renvoyé après validation d’une transaction', async () => {
    (api.put as jest.Mock).mockResolvedValue({
      data: {
        data: {
          transaction: {
            _id: 't1',
            groupId: 'g1',
            type: 'contribution',
            amount: 2500,
            currency: 'XOF',
            status: 'completed',
            createdAt: '2026-01-01',
          },
          group: { _id: 'g1', balance: 2500, currency: 'XOF' },
        },
      },
    });
    const result = await transactionService.verifyTransaction('t1');
    expect(result.transaction.status).toBe('completed');
    expect(result.group).toMatchObject({ balance: 2500 });
  });

  it('ne compte pas les membres retirés ou suspendus', () => {
    const group = normalizeGroup({
      _id: 'g1',
      name: 'Test',
      memberCount: 9,
      members: [
        { userId: 'a', status: 'active', role: 'admin' },
        { userId: 'b', status: 'left', role: 'member' },
        { userId: 'c', status: 'suspended', role: 'member' },
        { userId: 'd', role: 'member' },
      ],
    });
    expect(getActiveMemberCount(group.members)).toBe(2);
    expect(group.memberCount).toBe(2);
    expect(groupService).toBeDefined();
  });
});
