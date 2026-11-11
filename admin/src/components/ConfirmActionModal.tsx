import { useId } from 'react';
import ConfirmationModal from './ConfirmationModal';
import { ui } from '../utils/ui';

export default function ConfirmActionModal({ title, message, confirmLabel, onConfirm, onCancel }: {
  title: string; message: string; confirmLabel: string; onConfirm: () => void; onCancel: () => void;
}) {
  const id = useId();
  return (
    <ConfirmationModal id={id} title={title} onClose={onCancel}>
      <p className="mb-6 text-sm text-ink-muted">{message}</p>
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className={ui.secondaryButton}>Annuler</button>
        <button onClick={onConfirm} className={ui.dangerButton}>{confirmLabel}</button>
      </div>
    </ConfirmationModal>
  );
}
