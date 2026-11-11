import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import AdminLayout from '../components/AdminLayout';
import Pagination from '../components/Pagination';
import { ErrorMessage, LoadingState } from '../components/Feedback';
import StatusText from '../components/StatusText';
import { ui } from '../utils/ui';
interface Contact { _id: string; name: string; email: string; subject: string; message: string; status: 'new' | 'handled'; createdAt: string; }
interface Subscription { _id: string; email: string; active: boolean; consentedAt: string; }
export default function PublicInboxPage() {
  const [tab, setTab] = useState<'contact' | 'newsletter'>('contact');
  const [status, setStatus] = useState('new'); const [page, setPage] = useState(1);
  const [contacts, setContacts] = useState<Contact[]>([]); const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [total, setTotal] = useState(0); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [busy, setBusy] = useState('');
  const limit = 20;
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await api.get(tab === 'contact' ? '/admin/contact-submissions' : '/admin/newsletter-subscriptions', { params: { page, limit, ...(tab === 'contact' ? { status } : { active: status === 'inactive' ? 'false' : 'true' }) } });
      setContacts(response.data.data.submissions || []); setSubscriptions(response.data.data.subscriptions || []); setTotal(response.data.data.total);
      if (page > Math.max(1, response.data.data.pages)) setPage(Math.max(1, response.data.data.pages));
    } catch { setError('Impossible de charger les messages. Réessayez.'); }
    finally { setLoading(false); }
  }, [tab, page, status]);
  useEffect(() => { void load(); }, [load]);
  async function markHandled(id: string) {
    setBusy(id); setError('');
    try { await api.put(`/admin/contact-submissions/${id}/handled`); await load(); }
    catch { setError('Le message n’a pas pu être marqué comme traité.'); }
    finally { setBusy(''); }
  }
  const tabClass = (active: boolean) => `rounded px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${active ? 'bg-accent-weak text-accent' : 'text-ink-muted hover:text-ink'}`;
  return <AdminLayout subtitle="Messages et newsletter">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="inline-flex gap-0.5 rounded-md border border-border bg-surface p-0.5">
        <button aria-pressed={tab === 'contact'} className={tabClass(tab === 'contact')} onClick={() => { setTab('contact'); setStatus('new'); setPage(1); }}>Messages</button>
        <button aria-pressed={tab === 'newsletter'} className={tabClass(tab === 'newsletter')} onClick={() => { setTab('newsletter'); setStatus('active'); setPage(1); }}>Newsletter</button>
      </div>
      <label className="flex items-center gap-2 text-sm text-ink-muted">Statut<select value={status} onChange={event => { setStatus(event.target.value); setPage(1); }} className={`${ui.field} w-auto!`}>
        {tab === 'contact' ? <><option value="new">À traiter</option><option value="handled">Traités</option><option value="">Tous</option></> : <><option value="active">Actifs</option><option value="inactive">Désinscrits</option></>}
      </select></label>
    </div>
    {error && <ErrorMessage message={error} />}
    {loading ? <LoadingState /> : <>
      {tab === 'contact' ? (contacts.length > 0 && <div className={`${ui.card} divide-y divide-border`}>{contacts.map(contact => <article className="px-5 py-4 break-words" key={contact._id}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-ink">{contact.subject}</h3>
            <p className="text-sm text-ink-muted">{contact.name} · {contact.email} · <span className="tabular">{new Date(contact.createdAt).toLocaleDateString('fr-FR')}</span></p>
          </div>
          {contact.status === 'new' ? <button disabled={busy === contact._id} onClick={() => void markHandled(contact._id)} className={ui.secondaryButton}>{busy === contact._id ? 'Enregistrement…' : 'Marquer comme traité'}</button> : <StatusText tone="success">Traité</StatusText>}
        </div>
        <p className="mt-3 max-w-[75ch] text-sm leading-relaxed whitespace-pre-wrap text-ink">{contact.message}</p>
      </article>)}</div>) : (subscriptions.length > 0 && <ul className={`${ui.card} divide-y divide-border`}>{subscriptions.map(subscription => <li key={subscription._id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-3 text-sm break-words text-ink">{subscription.email}<span className="block text-sm text-ink-muted">Consentement : <span className="tabular">{new Date(subscription.consentedAt).toLocaleDateString('fr-FR')}</span></span></li>)}</ul>)}
      {total === 0 && <p className={`${ui.card} px-5 py-8 text-center text-sm text-ink-muted`}>Aucun résultat.</p>}<Pagination page={page} limit={limit} total={total} onChange={setPage} />
    </>}
  </AdminLayout>;
}
