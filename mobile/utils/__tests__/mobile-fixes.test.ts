import { amountError, parseAmountValue } from '../format';
import { getErrorMessage } from '../errorHandler';
import { voteSummary } from '../proposalDisplay';

describe('Montants et devises', () => {
  it('refuse les décimales en XOF, XAF et GNF', () => {
    expect(amountError('100', 'XOF')).toBe('');
    expect(amountError('100.5', 'XOF')).toBe('Montant entier requis pour cette devise');
    expect(amountError('10,25', 'XAF')).toBe('Montant entier requis pour cette devise');
    expect(amountError('1.01', 'GNF')).toBe('Montant entier requis pour cette devise');
  });

  it('accepte deux décimales maximum pour les devises fractionnées', () => {
    expect(amountError('12,5', 'EUR')).toBe('');
    expect(amountError('12.50', 'USD')).toBe('');
    expect(amountError('12.345', 'EUR')).toBe('Montant limité à deux décimales');
    expect(amountError('0', 'EUR')).toBe('Le montant doit être un nombre positif');
    expect(parseAmountValue('12,5')).toBe(12.5);
  });
});

describe('Erreurs réseau et références', () => {
  it('remplace une erreur 503 technique par un message lisible', () => {
    const message = getErrorMessage({
      response: { status: 503 },
      message: 'Request failed with status code 503',
    });
    expect(message).toMatch(/indisponible/i);
    expect(message).not.toContain('503');
  });

  it('conserve le message métier de doublon de référence', () => {
    expect(
      getErrorMessage({
        response: {
          status: 409,
          data: { message: 'Cette référence de paiement a déjà été comptabilisée' },
        },
      })
    ).toBe('Cette référence de paiement a déjà été comptabilisée');
  });
});

describe('Décompte des votes', () => {
  it('utilise les bulletins quand le résultat certifié est vide', () => {
    const votes = [
      { decision: 'for' as const, userId: 'u1', votedAt: '' },
      { decision: 'against' as const, userId: 'u2', votedAt: '' },
      { decision: 'abstain' as const, userId: 'u3', votedAt: '' },
    ];
    expect(
      voteSummary({
        result: {
          totalVotes: 0,
          votesFor: 0,
          votesAgainst: 0,
          votesAbstain: 0,
          participationRate: 0,
          decidedAt: '',
        },
        votes,
      })
    ).toMatchObject({ totalVotes: 3, votesFor: 1, votesAgainst: 1, votesAbstain: 1 });
  });
});
