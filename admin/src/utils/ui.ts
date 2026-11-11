// Classes partagées de la charte (DESIGN.md) : un seul vocabulaire de boutons, champs et cartes.
const buttonBase = 'inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50';

export const ui = {
  /** Action principale (un seul par zone d'écran). */
  primaryButton: `${buttonBase} bg-accent text-on-accent hover:bg-accent-hover`,
  /** Action secondaire : bordure neutre, texte encre. */
  secondaryButton: `${buttonBase} border border-border bg-surface text-ink hover:bg-canvas`,
  /** Action discrète (Déconnexion, Archiver…) : fantôme, texte atténué. */
  ghostButton: `${buttonBase} text-ink-muted hover:bg-canvas hover:text-ink`,
  /** Confirmation destructive, seulement dans une boîte de confirmation. */
  dangerButton: `${buttonBase} bg-danger text-white hover:opacity-90`,
  /** Action de ligne de table, en texte. */
  rowAction: 'rounded text-sm font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline',
  field: 'w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-subtle hover:border-ink-subtle focus:border-accent',
  card: 'rounded-md border border-border bg-surface',
  tableWrap: 'relative overflow-x-auto rounded-md border border-border bg-surface',
  th: 'px-3 py-2.5 first:pl-4 last:pr-4 text-left text-xs font-medium text-ink-muted whitespace-nowrap',
  td: 'px-3 py-3 first:pl-4 last:pr-4 text-sm text-ink',
  sectionTitle: 'text-sm font-semibold text-ink',
  neutralBadge: 'inline-flex items-center rounded bg-canvas px-1.5 py-0.5 text-xs font-medium text-ink-muted',
};

export type Tone = 'success' | 'warning' | 'danger' | 'neutral';

export const transactionStatusTone: Record<string, Tone> = {
  pending: 'warning',
  completed: 'success',
  failed: 'danger',
  cancelled: 'neutral',
};

export function formatAmount(amount: number, currency = 'XOF') {
  return `${amount.toLocaleString('fr-FR')} ${currency}`;
}
