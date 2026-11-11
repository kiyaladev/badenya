import { ErrorMessage } from '../components/Feedback';
import Pagination from '../components/Pagination';
import { roleLabels } from '../utils/labels';
import { ui } from '../utils/ui';
import StatusText from '../components/StatusText';
import { SearchIcon } from '../components/Icons';
import { useEffect, useState, useCallback } from 'react';

import adminService, { type User } from '../services/adminService';
import { getErrorMessage } from '../utils/errorHandler';
import { useDebounce } from '../hooks/useDebounce';
import AdminLayout from '../components/AdminLayout';
import { useUserStatusActions } from '../hooks/useAdminActions';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const limit = 10;

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getAllUsers({
        page: currentPage,
        limit,
        search: debouncedSearch || undefined,
      });
      setUsers(data.users);
      setTotalUsers(data.total);
    } catch (err) {
      setError(getErrorMessage(err) || 'Erreur lors du chargement des utilisateurs');
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, debouncedSearch]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  const { requestSuspend, activate, modal } = useUserStatusActions({ onSuccess: loadUsers, onError: setError });

  return (
    <AdminLayout subtitle="Gestion des utilisateurs">
        {/* Search Bar */}
        <div className="relative mb-4 max-w-md">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            placeholder="Rechercher par nom, email..."
            aria-label="Rechercher des utilisateurs"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
            }}
            className={`${ui.field} pl-9`}
          />
        </div>

        {error && <ErrorMessage message={error} />}

        {/* Users Table */}
        <div tabIndex={0} role="region" aria-label="Tableau des utilisateurs" className={ui.tableWrap}>
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-border">
                <th className={ui.th}>Utilisateur</th>
                <th className={ui.th}>Rôle</th>
                <th className={ui.th}>Statut</th>
                <th className={ui.th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 5 }, (_, row) => (
                  <tr key={row} aria-hidden="true">
                    {Array.from({ length: 4 }, (_, cell) => (
                      <td key={cell} className={ui.td}><div className="h-3.5 w-full max-w-36 animate-pulse rounded bg-canvas" /></td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-sm text-ink-muted">
                    Aucun utilisateur trouvé
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id} className="hover:bg-canvas">
                    <td className={`${ui.td} whitespace-nowrap`}>
                      <div className="flex items-start gap-3">
                        <div aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-canvas text-sm font-medium text-ink-muted">
                          {user.fullName?.[0] || 'U'}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-ink">
                            {user.fullName}
                          </div>
                          <div className="text-ink-muted">{user.email}</div>
                          {user.phone && <div className="tabular text-ink-muted">{user.phone}</div>}
                          <div className="text-xs text-ink-subtle">
                            Inscrit le {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className={`${ui.td} whitespace-nowrap`}>
                      <span className={ui.neutralBadge}>
                        {roleLabels[user.role] || user.role}
                      </span>
                    </td>
                    <td className={`${ui.td} whitespace-nowrap`}>
                      <StatusText tone={user.isActive ? 'success' : 'danger'}>{user.isActive ? 'Actif' : 'Suspendu'}</StatusText>
                    </td>
                    <td className={`${ui.td} whitespace-nowrap text-right`}>
                      {user.isActive ? (
                        <button
                          onClick={() => requestSuspend(user._id)}
                          className={ui.rowAction}
                        >
                          Suspendre
                        </button>
                      ) : (
                        <button
                          onClick={() => void activate(user._id)}
                          className={ui.rowAction}
                        >
                          Activer
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination page={currentPage} limit={limit} total={totalUsers} onChange={setCurrentPage} />

      {modal}
    </AdminLayout>
  );
}
