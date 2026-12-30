import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

import adminService, { type DashboardStats, type Group, type Transaction } from '../services/adminService';
import api from '../services/api';
import AdminLayout from '../components/AdminLayout';
import StatusText from '../components/StatusText';
import { ErrorMessage } from '../components/Feedback';
import { ChevronRightIcon } from '../components/Icons';
import { getErrorMessage } from '../utils/errorHandler';
import { groupTypeLabels, transactionStatusLabels, transactionTypeLabels } from '../utils/labels';
import { formatAmount, transactionStatusTone, ui } from '../utils/ui';
import { getActiveMemberCount } from '../utils/members';

// Données complémentaires, tirées des listes existantes de l'API (aucun point d'accès dédié).
// Chacune est facultative : si son appel échoue, sa section n'est simplement pas affichée.
interface Overview {
  pending?: { transactions: Transaction[]; total: number };
  recent?: Transaction[];
  groups?: Group[];
  newMessages?: number;
}

const userName = (transaction: Transaction) => typeof transaction.user === 'object' ? transaction.user?.fullName || 'N/A' : 'N/A';
const groupName = (transaction: Transaction) => typeof transaction.group === 'object' ? transaction.group?.name || '-' : '-';
const shortDate = (value: string) => new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return <div className="min-w-0 bg-surface px-5 py-4">
    <p className="text-sm font-medium text-ink-muted">{label}</p>
    {children}
  </div>;
}

function Panel({ title, action, children }: { title: string; action?: { to: string; label: string }; children: ReactNode }) {
  return <section className={ui.card}>
    <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
      <h2 className={ui.sectionTitle}>{title}</h2>
      {action && <Link to={action.to} className="inline-flex items-center gap-1 rounded text-sm font-medium text-accent hover:text-accent-hover">{action.label}<ChevronRightIcon className="h-4 w-4" /></Link>}
    </div>
    {children}
  </section>;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [overview, setOverview] = useState<Overview>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
    loadOverview();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await adminService.getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err) || 'Failed to load dashboard stats');
      console.error('Error loading stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadOverview = async () => {
    const [pending, recent, groups, messages] = await Promise.allSettled([
      adminService.getAllTransactions({ status: 'pending', limit: 5 }),
      adminService.getAllTransactions({ limit: 6 }),
      adminService.getAllGroups({ limit: 5 }),
      api.get('/admin/contact-submissions', { params: { status: 'new', limit: 1 } }),
    ]);
    const next: Overview = {};
    if (pending.status === 'fulfilled' && Array.isArray(pending.value?.transactions)) next.pending = pending.value;
    if (recent.status === 'fulfilled' && Array.isArray(recent.value?.transactions)) next.recent = recent.value.transactions;
    if (groups.status === 'fulfilled' && Array.isArray(groups.value?.groups)) next.groups = groups.value.groups;
    const messageTotal = messages.status === 'fulfilled' ? messages.value?.data?.data?.total : undefined;
    if (typeof messageTotal === 'number') next.newMessages = messageTotal;
    setOverview(next);
  };

  const { pending, recent, groups, newMessages } = overview;

  return (
    <AdminLayout subtitle="Tableau de bord">
      {loading && <p role="status" className="py-8 text-sm text-ink-muted">Chargement du tableau de bord...</p>}
      {error && <ErrorMessage message={error} />}

      {stats && (
        <div className="space-y-6">
          <section aria-label="Chiffres clés" className="grid grid-cols-1 gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Utilisateurs">
              <p className="tabular mt-1 text-2xl font-semibold text-ink">{stats.totalUsers}</p>
              <p className="mt-1 text-sm text-ink-muted"><span className="tabular">{stats.activeUsers}</span> actifs</p>
              <p className="tabular text-sm text-ink-muted">+{stats.recentActivity.newUsers} sur 30 jours</p>
            </Stat>
            <Stat label="Groupes">
              <p className="tabular mt-1 text-2xl font-semibold text-ink">{stats.totalGroups}</p>
              <p className="mt-1 text-sm text-ink-muted"><span className="tabular">{stats.activeGroups}</span> actifs</p>
              <p className="tabular text-sm text-ink-muted">+{stats.recentActivity.newGroups} sur 30 jours</p>
            </Stat>
            <Stat label="Transactions">
              <p className="tabular mt-1 text-2xl font-semibold text-ink">{stats.totalTransactions}</p>
              <p className="tabular mt-1 text-sm text-ink-muted">+{stats.recentActivity.newTransactions} sur 30 jours</p>
            </Stat>
            <Stat label="Montant total des transactions">
              {Object.entries(stats.totalsByCurrency || { XOF: stats.totalTransactionVolume }).map(([currency, value]) => (
                <p key={currency} className="tabular mt-1 text-2xl font-semibold break-words text-ink">{formatAmount(typeof value === 'number' ? value : value.totalTransactionVolume, currency)}</p>
              ))}
            </Stat>
          </section>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="min-w-0 space-y-6 xl:col-span-2">
              {pending && (
                <Panel title={`Transactions en attente${pending.total ? ` (${pending.total})` : ''}`} action={pending.total ? { to: '/transactions', label: 'Voir les transactions' } : undefined}>
                  {pending.transactions.length === 0 ? (
                    <p className="px-5 py-6 text-sm text-ink-muted">Aucune transaction en attente de validation.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full">
                        <thead><tr className="border-b border-border">
                          <th className={ui.th}>Date</th><th className={ui.th}>Utilisateur</th><th className={ui.th}>Groupe</th><th className={ui.th}>Type</th><th className={`${ui.th} text-right`}>Montant</th>
                        </tr></thead>
                        <tbody className="divide-y divide-border">
                          {pending.transactions.map(transaction => (
                            <tr key={transaction._id}>
                              <td className={`${ui.td} tabular whitespace-nowrap text-ink-muted`}>{shortDate(transaction.createdAt)}</td>
                              <td className={`${ui.td} whitespace-nowrap`}>{userName(transaction)}</td>
                              <td className={`${ui.td} whitespace-nowrap`}>{groupName(transaction)}</td>
                              <td className={`${ui.td} whitespace-nowrap text-ink-muted`}>{transactionTypeLabels[transaction.type] || transaction.type}</td>
                              <td className={`${ui.td} tabular text-right whitespace-nowrap font-medium`}>{formatAmount(transaction.amount, transaction.currency || 'XOF')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Panel>
              )}

              {recent && recent.length > 0 && (
                <Panel title="Activité récente" action={{ to: '/transactions', label: 'Tout voir' }}>
                  <ul className="divide-y divide-border">
                    {recent.map(transaction => (
                      <li key={transaction._id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-sm text-ink">
                            <span className="font-medium">{userName(transaction)}</span>
                            <span className="text-ink-muted"> · {transactionTypeLabels[transaction.type] || transaction.type} · {groupName(transaction)}</span>
                          </p>
                          <p className="tabular text-xs text-ink-muted">{shortDate(transaction.createdAt)}</p>
                        </div>
                        <StatusText tone={transactionStatusTone[transaction.status] || 'neutral'}>{transactionStatusLabels[transaction.status] || transaction.status}</StatusText>
                        <p className="tabular w-32 text-right text-sm font-medium whitespace-nowrap text-ink">{formatAmount(transaction.amount, transaction.currency || 'XOF')}</p>
                      </li>
                    ))}
                  </ul>
                </Panel>
              )}
            </div>

            <div className="grid min-w-0 grid-cols-1 content-start items-start gap-6 md:grid-cols-2 xl:grid-cols-1">
              {newMessages !== undefined && (
                <Panel title="Messages du site" action={{ to: '/inbox', label: 'Ouvrir' }}>
                  <div className="px-5 py-4">
                    <p className="tabular text-2xl font-semibold text-ink">{newMessages}</p>
                    <p className="text-sm text-ink-muted">{newMessages > 1 ? 'messages à traiter' : 'message à traiter'}</p>
                  </div>
                </Panel>
              )}

              {groups && groups.length > 0 && (
                <Panel title="Derniers groupes créés" action={{ to: '/groups', label: 'Tous' }}>
                  <ul className="divide-y divide-border">
                    {groups.map(group => (
                      <li key={group._id}>
                        <Link to={`/groups/${group._id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-canvas">
                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-medium text-ink">{group.name}</p>
                            <p className="text-xs text-ink-muted">{groupTypeLabels[group.type] || group.type} · <span className="tabular">{getActiveMemberCount(group.members)}</span> membres</p>
                          </div>
                          <p className="tabular text-right text-sm whitespace-nowrap text-ink">{formatAmount(group.balance, group.currency)}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Panel>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
