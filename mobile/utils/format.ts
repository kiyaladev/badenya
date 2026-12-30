export const formatMoney = (amount: number, currency = 'XOF') =>
  amount.toLocaleString('fr-FR') + '\u00a0' + currency;

export const searchKey = (text: string) =>
  text
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Devises sans sous-unité : un montant décimal ne peut pas être comptabilisé. */
export const ZERO_DECIMAL_CURRENCIES = ['XOF', 'XAF', 'GNF'] as const;

export const normalizeCurrency = (currency?: string) =>
  (currency || 'XOF').trim().toUpperCase();

export const currencyFactor = (currency?: string) =>
  (ZERO_DECIMAL_CURRENCIES as readonly string[]).includes(normalizeCurrency(currency))
    ? 1
    : 100;

/**
 * Valide une saisie de montant selon la précision de la devise (miroir du backend).
 * Retourne un message d'erreur ou une chaîne vide.
 */
export function amountError(value: string, currency = 'XOF'): string {
  const raw = (value ?? '').trim();
  if (!raw) return 'Le montant est requis';
  const normalized = raw.replace(/\s/g, '').replace(',', '.');
  if (!/^\d+(?:\.\d+)?$/.test(normalized)) return 'Le montant doit être un nombre positif';
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount <= 0) return 'Le montant doit être un nombre positif';
  const factor = currencyFactor(currency);
  const minor = Math.round(amount * factor);
  if (!Number.isSafeInteger(minor) || Math.abs(amount * factor - minor) > 1e-6) {
    return factor === 1
      ? 'Montant entier requis pour cette devise'
      : 'Montant limité à deux décimales';
  }
  return '';
}

/** Convertit une saisie déjà validée en nombre (accepte la virgule décimale). */
export function parseAmountValue(value: string): number {
  return Number(String(value ?? '').trim().replace(/\s/g, '').replace(',', '.'));
}
