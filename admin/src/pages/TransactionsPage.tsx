import ConfirmationModal from '../components/ConfirmationModal';
import { Toast } from '../components/Feedback';
import { ErrorMessage } from '../components/Feedback';
import Pagination from '../components/Pagination';
import { transactionStatusLabels, transactionTypeLabels } from '../utils/labels';
import { formatAmount, transactionStatusTone, ui } from '../utils/ui';
import StatusText from '../components/StatusText';
import { SearchIcon } from '../components/Icons';
import { useEffect, useState, useCallback } from 'react';

import adminService, { type Transaction } from '../services/adminService';
import { getErrorMessage } from '../utils/errorHandler';
import { useDebounce } from '../hooks/useDebounce';
import AdminLayout from '../components/AdminLayout';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [flagModal, setFlagModal] = useState<string | null>(null);
  const [flagReason, setFlagReason] = useState('');
  const [flagLoading, setFlagLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const limit = 10;

  const showNotification = useCallback((notif: { type: 'success' | 'error'; message: string }) => {
    setNotification(notif);
    setTimeout(() => setNotification(null), 5000);
  }, []);

  const loadTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getAllTransactions({
        page: currentPage,
        limit,
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
        type: typeFilter || undefined,
      });
      setTransactions(data.transactions);
      setTotalTransactions(data.total);
    } catch (err) {
      setError(getErrorMessage(err) || 'Erreur lors du chargement des transactions');
      console.error('Error loading transactions:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, debouncedSearch, statusFilter, typeFilter]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const handleFlagTransaction = async (transactionId: string) => {
    const reason = flagReason.trim();
    if (!reason) return;

    try {
      setFlagLoading(true);
      await adminService.flagTransaction(transactionId, reason);
      setFlagModal(null);
      setFlagReason('');
      showNotification({ type: 'success', message: 'Transaction signalée avec succès' });
      await loadTransactions();
    } catch (err) {
      setFlagModal(null);
      setFlagReason('');
      showNotification({ type: 'error', message: getErrorMessage(err) || 'Erreur lors du signalement' });
    } finally {
      setFlagLoading(false);
    }
  };

  const getTypeLabel = (type: string) => transactionTypeLabels[type] || type;
  // Une colonne n'est pas répétée quand le filtre courant fixe déjà sa valeur.
  const showType = !typeFilter;
  const showStatus = !statusFilter;
  const columnCount = 5 + (showType ? 1 : 0) + (showStatus ? 1 : 0);

  return (
    <AdminLayout subtitle="Suivi des transactions">
        {/* Filters */}
        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            placeholder="Rechercher..."
            aria-label="Rechercher des transactions"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className={`${ui.field} pl-9`}
          />
          </div>
          <select
            aria-label="Statut de transaction"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className={ui.field}
          >
            <option value="">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="completed">Terminée</option>
            <option value="failed">Échouée</option><option value="cancelled">Annulée</option>
          </select>
          <select
            aria-label="Type de transaction"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className={ui.field}
          >
            <option value="">Tous les types</option>
            <option value="contribution">Contribution</option>
            <option value="expense">Dépense</option>
          </select>
        </div>

        {error && <ErrorMessage message={error} />}

        {/* Transactions Table */}
        <div tabIndex={0} role="region" aria-label="Tableau des transactions" className={ui.tableWrap}>
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-border">
                <th className={ui.th}>Date</th>
                <th className={ui.th}>Utilisateur</th>
                <th className={ui.th}>Groupe</th>
                {showType && <th className={ui.th}>Type</th>}
                <th className={`${ui.th} text-right`}>Montant</th>
                {showStatus && <th className={ui.th}>Statut</th>}
                <th className={ui.th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 5 }, (_, row) => (
                  <tr key={row} aria-hidden="true">
                    {Array.from({ length: columnCount }, (_, cell) => (
                      <td key={cell} className={ui.td}><div className="h-3.5 w-full max-w-28 animate-pulse rounded bg-canvas" /></td>
                    ))}
                  </tr>
                ))
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={columnCount} className="px-4 py-10 text-center text-sm text-ink-muted">
                    Aucune transaction trouvée
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                  <tr key={transaction._id} className="hover:bg-canvas">
                    <td className={`${ui.td} tabular whitespace-nowrap text-ink-muted`}>
                      {new Date(transaction.createdAt).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                      })}
                    </td>
                    <td className={`${ui.td} whitespace-nowrap`}>
                      <div className="font-medium text-ink">
                        {typeof transaction.user === 'object' ? transaction.user?.fullName || 'N/A' : 'N/A'}
                      </div>
                      <div className="text-ink-muted">{typeof transaction.user === 'object' && transaction.user?.email}</div>
                    </td>
                    <td className={`${ui.td} min-w-40`}>
                      {typeof transaction.group === 'object' ? transaction.group?.name : '-'}
                    </td>
                    {showType && (
                      <td className={`${ui.td} whitespace-nowrap text-ink-muted`}>
                        {getTypeLabel(transaction.type)}
                      </td>
                    )}
                    <td className={`${ui.td} tabular whitespace-nowrap text-right font-medium`}>
                      {formatAmount(transaction.amount, transaction.currency || 'XOF')}
                    </td>
                    {showStatus && (
                      <td className={`${ui.td} whitespace-nowrap`}>
                        <StatusText tone={transactionStatusTone[transaction.status] || 'neutral'}>{transactionStatusLabels[transaction.status] || transaction.status}</StatusText>
                      </td>
                    )}
                    <td className={`${ui.td} whitespace-nowrap text-right`}>
                      <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1">
                        {(transaction.flagged || transaction.flag) && <StatusText tone="danger">Signalée</StatusText>}
                        <button
                          onClick={() => { setFlagModal(transaction._id); setFlagReason(''); }}
                          className={ui.rowAction}
                        >
                          Signaler
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination page={currentPage} limit={limit} total={totalTransactions} onChange={setCurrentPage} />

      {/* Notification Toast */}
      {notification && <Toast notification={notification} onClose={() => setNotification(null)} />}

      {/* Flag Transaction Modal */}
      {flagModal && (
        <ConfirmationModal id="flag-transaction-title" title="Signaler la transaction" onClose={() => { setFlagModal(null); setFlagReason(''); }}>
            <p className="mb-4 text-sm text-ink-muted">Veuillez indiquer la raison du signalement :</p>
            <input
              type="text"
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
              placeholder="Raison du signalement"
              aria-label="Raison du signalement"
              className={`${ui.field} mb-6`}
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => { setFlagModal(null); setFlagReason(''); }}
                className={ui.secondaryButton}
              >
                Annuler
              </button>
              <button
                onClick={() => handleFlagTransaction(flagModal)}
                disabled={!flagReason.trim() || flagLoading}
                className={ui.dangerButton}
              >
                {flagLoading ? 'Signalement...' : 'Signaler'}
              </button>
            </div>
        </ConfirmationModal>
      )}
    </AdminLayout>
  );
}
