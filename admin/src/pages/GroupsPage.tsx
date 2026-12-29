import { ErrorMessage } from '../components/Feedback';
import Pagination from '../components/Pagination';
import { groupTypeLabels } from '../utils/labels';
import { formatAmount, ui } from '../utils/ui';
import StatusText from '../components/StatusText';
import { SearchIcon } from '../components/Icons';
import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import adminService, { type Group } from '../services/adminService';
import { getErrorMessage } from '../utils/errorHandler';
import { useDebounce } from '../hooks/useDebounce';
import AdminLayout from '../components/AdminLayout';
import { useArchiveGroupAction } from '../hooks/useAdminActions';
import { getActiveMemberCount } from '../utils/members';

export default function GroupsPage() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalGroups, setTotalGroups] = useState(0);
  const limit = 10;

  const loadGroups = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getAllGroups({
        page: currentPage,
        limit,
        search: debouncedSearch || undefined,
        type: typeFilter || undefined,
      });
      setGroups(data.groups);
      setTotalGroups(data.total);
    } catch (err) {
      setError(getErrorMessage(err) || 'Erreur lors du chargement des groupes');
      console.error('Error loading groups:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, debouncedSearch, typeFilter]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, typeFilter]);

  const { requestArchive, modal } = useArchiveGroupAction({ onSuccess: loadGroups, onError: setError });

  const getGroupTypeLabel = (type: string) => groupTypeLabels[type] || type;



  return (
    <AdminLayout subtitle="Gestion des groupes">
        {/* Filters */}
        <div className="mb-4 flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1 md:max-w-md">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            placeholder="Rechercher par nom..."
            aria-label="Rechercher des groupes"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
            }}
            className={`${ui.field} pl-9`}
          />
          </div>
          <select
            aria-label="Type de groupe"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
            }}
            className={`${ui.field} md:w-56`}
          >
            <option value="">Tous les types</option>
            {Object.entries(groupTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>

        {error && <ErrorMessage message={error} />}

        {/* Groups Table */}
        <div tabIndex={0} role="region" aria-label="Tableau des groupes" aria-busy={loading} className={ui.tableWrap}>
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-border">
                <th className={ui.th}>Groupe</th>
                {!typeFilter && <th className={ui.th}>Type</th>}
                <th className={ui.th}>Statut</th>
                <th className={`${ui.th} text-right`}>Membres</th>
                <th className={`${ui.th} text-right`}>Solde</th>
                <th className={ui.th}>Créé le</th>
                <th className={ui.th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 5 }, (_, row) => (
                  <tr key={row} aria-hidden="true">
                    {Array.from({ length: typeFilter ? 6 : 7 }, (_, cell) => (
                      <td key={cell} className={ui.td}><div className="h-3.5 w-full max-w-28 animate-pulse rounded bg-canvas" /></td>
                    ))}
                  </tr>
                ))
              ) : groups.length === 0 ? (
                <tr>
                  <td colSpan={typeFilter ? 6 : 7} className="px-4 py-10 text-center text-sm text-ink-muted">Aucun groupe trouvé</td>
                </tr>
              ) : (
                groups.map((group) => (
                  <tr key={group._id} className="hover:bg-canvas">
                    <td className={`${ui.td} font-medium`}>{group.name}</td>
                    {!typeFilter && <td className={`${ui.td} whitespace-nowrap text-ink-muted`}>{getGroupTypeLabel(group.type)}</td>}
                    <td className={`${ui.td} whitespace-nowrap`}>
                      <StatusText tone={group.isActive ? 'success' : 'neutral'}>{group.isActive ? 'Actif' : 'Archivé'}</StatusText>
                    </td>
                    <td className={`${ui.td} tabular text-right`}>{getActiveMemberCount(group.members)}</td>
                    <td className={`${ui.td} tabular whitespace-nowrap text-right font-medium`}>{formatAmount(group.balance, group.currency)}</td>
                    <td className={`${ui.td} tabular whitespace-nowrap text-ink-muted`}>{new Date(group.createdAt).toLocaleDateString('fr-FR')}</td>
                    <td className={`${ui.td} whitespace-nowrap text-right`}>
                      <div className="flex items-center justify-end gap-4">
                        {group.isActive && (
                          <button onClick={() => requestArchive(group._id)} className={ui.rowAction}>
                            Archiver
                          </button>
                        )}
                        <button onClick={() => navigate(`/groups/${group._id}`)} className={`${ui.secondaryButton} px-3 py-1.5`}>
                          Détails
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination page={currentPage} limit={limit} total={totalGroups} onChange={setCurrentPage} />

      {modal}
    </AdminLayout>
  );
}
