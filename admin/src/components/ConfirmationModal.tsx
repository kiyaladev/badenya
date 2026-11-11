import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '../hooks/useFocusTrap';
export default function ConfirmationModal({ title, id, onClose, children }: { title: string; id: string; onClose: () => void; children: ReactNode }) {
  const ref = useFocusTrap<HTMLDivElement>(true);
  useEffect(() => {
    const root = document.getElementById('root');
    const previousInert = root?.inert;
    if (root) root.inert = true;
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('keydown', escape);
      if (root) root.inert = previousInert || false;
    };
  }, [onClose]);
  return createPortal(<div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" onClick={onClose}>
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={id} onClick={event => event.stopPropagation()} className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-md border border-border bg-surface p-6 shadow-[0_16px_48px_rgba(23,32,31,0.18)]">
      <h2 id={id} className="mb-2 text-base font-semibold text-ink">{title}</h2>{children}
    </div>
  </div>, document.body);
}
