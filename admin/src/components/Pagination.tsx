import { ui } from '../utils/ui';

export default function Pagination({ page, limit, total, onChange }: { page: number; limit: number; total: number; onChange: (page: number) => void }) {
  const pages = Math.ceil(total / limit);
  if (pages <= 1) return null;
  return <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-muted">
    <p className="tabular">{(page - 1) * limit + 1}–{Math.min(page * limit, total)} sur {total}</p>
    <div className="flex flex-wrap items-center gap-2">
      <button className={ui.secondaryButton} disabled={page === 1} onClick={() => onChange(page - 1)}>Précédent</button>
      <span aria-live="polite" className="tabular px-1">Page {page} sur {pages}</span>
      <button className={ui.secondaryButton} disabled={page >= pages} onClick={() => onChange(page + 1)}>Suivant</button>
    </div>
  </nav>;
}
