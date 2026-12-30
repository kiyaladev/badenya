import { useGroupStore } from '../groupStore';
import { useTransactionStore } from '../transactionStore';
import transactionService from '@/services/transaction.service';

jest.mock('@/services/group.service', () => ({
  __esModule: true,
  default: {
    getMyGroups: jest.fn(),
    getGroupById: jest.fn(),
    createGroup: jest.fn(),
    updateGroup: jest.fn(),
    deleteGroup: jest.fn(),
  },
}));
jest.mock('@/services/transaction.service', () => ({
  __esModule: true,
  default: {
    getGroupTransactions: jest.fn(),
    getTransactionById: jest.fn(),
    createTransaction: jest.fn(),
    verifyTransaction: jest.fn(),
    cancelTransaction: jest.fn(),
  },
}));

const group = {
  _id: 'g1',
  name: 'Groupe',
  type: 'tontine' as const,
  contributionAmount: 1000,
  frequency: 'monthly' as const,
  contributionSettings: { amount: 1000, frequency: 'monthly' as const, autoReminder: true },
  members: [],
  balance: 1000,
  currency: 'XOF',
  createdAt: '2026-01-01',
};

describe('Mise à jour immédiate du solde', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useGroupStore.setState({ groups: [group], currentGroup: group, isLoading: false, error: null });
    useTransactionStore.setState({
      transactions: [],
      currentTransaction: null,
      isLoading: false,
      error: null,
    });
  });

  it('applique un instantané serveur au groupe courant', () => {
    useGroupStore.getState().applyGroupSnapshot('g1', {
      balance: 2500,
      stats: { totalContributions: 2500, totalExpenses: 0 },
    });
    expect(useGroupStore.getState().groups[0].balance).toBe(2500);
    expect(useGroupStore.getState().currentGroup?.balance).toBe(2500);
    expect(useGroupStore.getState().groups[0].stats?.totalContributions).toBe(2500);
  });

  it('applique le solde renvoyé par la validation de transaction', async () => {
    (transactionService.verifyTransaction as jest.Mock).mockResolvedValue({
      transaction: {
        _id: 't1',
        groupId: 'g1',
        type: 'contribution',
        amount: 1500,
        currency: 'XOF',
        status: 'completed',
        createdAt: '2026-01-01',
      },
      group: { _id: 'g1', balance: 2500, currency: 'XOF' },
    });
    await useTransactionStore.getState().verifyTransaction('t1');
    expect(useGroupStore.getState().groups[0].balance).toBe(2500);
    expect(useTransactionStore.getState().currentTransaction?.status).toBe('completed');
  });
});
