import { formatMoney, searchKey } from '../format';
import { getErrorMessage } from '../errorHandler';
import { calendarDay, parseCalendarDay } from '../reportDates';
import { proposalStatuses, voteSummary } from '../proposalDisplay';

it('uses the certified count when the individual ballots are unavailable', () => {
  const result = {
    totalVotes: 3,
    votesFor: 2,
    votesAgainst: 1,
    votesAbstain: 0,
    participationRate: 60,
    decidedAt: '2026-03-01',
  };
  expect(voteSummary({ result, votes: [] })).toEqual(result);
  expect(voteSummary({ votes: [{ decision: 'abstain', votedAt: '', userId: 'v' }] })).toMatchObject(
    { totalVotes: 1, votesAbstain: 1, votesFor: 0 }
  );
  expect(proposalStatuses.expired.label).toBe('Expirée');
});
it('searches names without accents and keeps the selected currency', () => {
  expect(searchKey(' ÉPARGNE été ')).toBe('epargne ete');
  expect(formatMoney(1250.5, 'EUR')).toMatch(/1\s250,5\sEUR/);
});
it('preserves local days and rejects invalid input', () => {
  expect(calendarDay(parseCalendarDay('2028-02-29')!)).toBe('2028-02-29');
  expect(parseCalendarDay('2026-02-29')).toBeUndefined();
  expect(parseCalendarDay('')).toBeUndefined();
});
it.each([401, 403])('replaces Axios %i errors with an explanation', status => {
  const err = { response: { status }, message: 'Request failed with status code ' + status };
  expect(getErrorMessage(err)).toMatch(/session|compte/);
  expect(getErrorMessage(err)).not.toContain(String(status));
  expect(
    getErrorMessage({
      response: { status: 403, data: { message: 'Démonstration en lecture seule.' } },
    })
  ).toBe('Démonstration en lecture seule.');
});
