import { Toast } from '../components/Feedback';
import { LoadingState } from '../components/Feedback';
import { ErrorMessage } from '../components/Feedback';
import { groupTypeLabels, roleLabels } from '../utils/labels';
import { formatAmount, ui } from '../utils/ui';
import StatusText from '../components/StatusText';
import { ChevronLeftIcon } from '../components/Icons';
import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import adminService, { type Group } from '../services/adminService';
import { getErrorMessage } from '../utils/errorHandler';
import AdminLayout from '../components/AdminLayout';
import { useArchiveGroupAction } from '../hooks/useAdminActions';
import { getActiveMembers } from '../utils/members';

export default function GroupDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadGroup = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getGroupById(id);
      setGroup(data);
    } catch (err) {
      setError(getErrorMessage(err) || 'Erreur lors du chargement du groupe');
      console.error('Error loading group:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      loadGroup();
    }
  }, [id, loadGroup]);

  const showNotification = useCallback((notif: { type: 'success' | 'error'; message: string }) => {
    setNotification(notif);
    setTimeout(() => setNotification(null), 5000);
  }, []);

  const { requestArchive, modal } = useArchiveGroupAction({
    onSuccess: async message => { showNotification({ type: 'success', message }); await loadGroup(); },
    onError: message => showNotification({ type: 'error', message }),
  });

  const getGroupTypeLabel = (type: string) => groupTypeLabels[type] || type;
  const activeMembers = group ? getActiveMembers(group.members) : [];

  return (
    <AdminLayout subtitle="Détails du groupe">
        {/* Back Button */}
        <button
          onClick={() => navigate('/groups')}
          className="-mt-2 mb-4 inline-flex items-center gap-1 rounded text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Retour à la liste
        </button>

        {error && <ErrorMessage message={error} />}

        {loading ? (
          <LoadingState />
        ) : group ? (
          <div className="space-y-6">
            {/* Group Info Card */}
            <section className={ui.card}>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold text-ink">{group.name}</h2>
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <span className={ui.neutralBadge}>{getGroupTypeLabel(group.type)}</span>
                    <StatusText tone={group.isActive ? 'success' : 'neutral'}>{group.isActive ? 'Actif' : 'Archivé'}</StatusText>
                  </div>
                </div>
                {group.isActive && (
                  <button
                    onClick={() => id && requestArchive(id)}
                    className={ui.ghostButton}
                  >
                    Archiver le groupe
                  </button>
                )}
              </div>

              <div className="px-5 py-4">
                <h3 className={`${ui.sectionTitle} mb-3`}>Informations</h3>
                <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="text-sm text-ink-muted">Solde du groupe</dt>
                    <dd className="tabular mt-1 text-2xl font-semibold text-ink">
                      {formatAmount(group.balance, group.currency)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-ink-muted">Nombre de membres</dt>
                    <dd className="tabular mt-1 text-2xl font-semibold text-ink">{activeMembers.length}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-ink-muted">Type de groupe</dt>
                    <dd className="mt-1 text-sm text-ink">{getGroupTypeLabel(group.type)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-ink-muted">Date de création</dt>
                    <dd className="mt-1 text-sm text-ink">
                      {new Date(group.createdAt).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-3">
              {/* Members Section */}
              <section className={`${ui.card} lg:col-span-2`}>
                <h3 className={`${ui.sectionTitle} border-b border-border px-5 py-3`}>Membres (<span className="tabular">{activeMembers.length}</span>)</h3>
                {activeMembers.length > 0 ? (
                  <ul className="divide-y divide-border">
                    {activeMembers.map((member, index: number) => (
                      <li key={typeof member.userId === 'object' ? member.userId?._id : `member-${index}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-canvas text-sm font-medium text-ink-muted">
                            {typeof member.userId === 'object' && member.userId?.fullName?.[0] || 'U'}
                          </div>
                          <div className="min-w-0 break-words">
                            <p className="text-sm font-medium text-ink">
                              {typeof member.userId === 'object' ? member.userId?.fullName || 'Utilisateur' : 'Utilisateur'}
                            </p>
                            <p className="text-sm text-ink-muted">{typeof member.userId === 'object' && member.userId?.email || ''}</p>
                          </div>
                        </div>
                        <span className={ui.neutralBadge}>
                          {roleLabels[member.role] || member.role}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-5 py-6 text-sm text-ink-muted">Aucun membre</p>
                )}
              </section>

              {/* Group totals are authoritative server statistics. */}
              <section className={`${ui.card} self-start`}>
                <h3 className={`${ui.sectionTitle} border-b border-border px-5 py-3`}>Statistiques</h3>
                <dl className="divide-y divide-border">
                  <div className="flex items-baseline justify-between gap-4 px-5 py-3"><dt className="text-sm text-ink-muted">Cotisations validées</dt><dd className="tabular text-right text-sm font-medium whitespace-nowrap text-ink">{formatAmount(group.stats?.totalContributions || 0, group.currency)}</dd></div>
                  <div className="flex items-baseline justify-between gap-4 px-5 py-3"><dt className="text-sm text-ink-muted">Dépenses validées</dt><dd className="tabular text-right text-sm font-medium whitespace-nowrap text-ink">{formatAmount(group.stats?.totalExpenses || 0, group.currency)}</dd></div>
                  <div className="flex items-baseline justify-between gap-4 px-5 py-3"><dt className="text-sm text-ink-muted">Membres actifs</dt><dd className="tabular text-right text-sm font-medium text-ink">{activeMembers.length}</dd></div>
                  <div className="flex items-baseline justify-between gap-4 px-5 py-3"><dt className="text-sm text-ink-muted">Propositions ouvertes</dt><dd className="tabular text-right text-sm font-medium text-ink">{group.stats?.activeProposals || 0}</dd></div>
                </dl>
              </section>
            </div>
          </div>
        ) : (
          <div className={`${ui.card} p-8 text-center`}>
            <p className="text-sm text-ink-muted">Groupe non trouvé</p>
          </div>
        )}

      {/* Notification Toast */}
      {notification && <Toast notification={notification} onClose={() => setNotification(null)} />}

      {modal}
    </AdminLayout>
  );
}
