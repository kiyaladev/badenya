export const formatMoney = (amount: number, currency = 'XOF') =>
  amount.toLocaleString('fr-FR') + '\u00a0' + currency;

export const searchKey = (text: string) =>
  text
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
