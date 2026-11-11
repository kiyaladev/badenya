import { AlertIcon, CloseIcon } from './Icons';

export function LoadingState({ message = 'Chargement...' }: { message?: string }) {
  return <div role="status" className="rounded-md border border-border bg-surface p-8 text-center text-sm text-ink-muted">
    <div aria-hidden="true" className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-border border-t-accent" /><p>{message}</p>
  </div>;
}
export function ErrorMessage({ message }: { message: string }) {
  return <div role="alert" className="mb-6 flex items-start gap-2 rounded-md border border-border bg-danger-weak px-4 py-3 text-sm text-danger">
    <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" /><p>{message}</p>
  </div>;
}
export function Toast({ notification, onClose }: { notification: { type: 'success' | 'error'; message: string }; onClose: () => void }) {
  const success = notification.type === 'success';
  return <div role="status" aria-live="polite" className="fixed top-4 right-4 left-4 z-50 rounded-md border border-border bg-surface p-4 text-sm text-ink shadow-[0_8px_24px_rgba(23,32,31,0.12)] sm:left-auto sm:max-w-md">
    <div className="flex items-start justify-between gap-3">
      <p className="flex items-start gap-2"><span aria-hidden="true" className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${success ? 'bg-success' : 'bg-danger'}`} /><span>{notification.message}</span></p>
      <button onClick={onClose} aria-label="Fermer la notification" className="-m-1 rounded p-1 text-ink-muted hover:bg-canvas hover:text-ink"><CloseIcon /></button>
    </div>
  </div>;
}
