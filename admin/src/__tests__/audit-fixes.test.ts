import { getErrorMessage } from '../utils/errorHandler';
import { getActiveMembers, getActiveMemberCount } from '../utils/members';
import adminService from '../services/adminService';
import api from '../services/api';

jest.mock('../services/api');

describe('Admin — membres actifs', () => {
  it('exclut les membres retirés et suspendus des effectifs', () => {
    const members = [
      { userId: 'a', status: 'active', role: 'admin', joinedAt: '2026-01-01' },
      { userId: 'b', status: 'left', role: 'member', joinedAt: '2026-01-01' },
      { userId: 'c', status: 'suspended', role: 'member', joinedAt: '2026-01-01' },
      { userId: 'd', role: 'member', joinedAt: '2026-01-01' },
    ];
    expect(getActiveMembers(members).map(member => member.userId)).toEqual(['a', 'd']);
    expect(getActiveMemberCount(members)).toBe(2);
  });

  it('normalise memberCount à partir des membres actifs des groupes', async () => {
    (api.get as jest.Mock).mockResolvedValue({
      data: {
        data: {
          total: 1,
          groups: [
            {
              _id: 'g1',
              name: 'Groupe',
              members: [
                { userId: 'a', status: 'active', role: 'admin' },
                { userId: 'b', status: 'left', role: 'member' },
              ],
            },
          ],
        },
      },
    });
    const data = await adminService.getAllGroups();
    expect(data.groups[0].memberCount).toBe(1);
  });
});

describe('Admin — messages d’erreur', () => {
  it('traduit les erreurs techniques 401, 403 et 503', () => {
    expect(
      getErrorMessage({
        response: { status: 401 },
        message: 'Request failed with status code 401',
      })
    ).toMatch(/session/i);
    expect(
      getErrorMessage({
        response: { status: 403 },
        message: 'Request failed with status code 403',
      })
    ).toMatch(/compte/i);
    expect(
      getErrorMessage({
        response: { status: 503 },
        message: 'Request failed with status code 503',
      })
    ).toMatch(/indisponible/i);
  });

  it('conserve un message métier français', () => {
    expect(
      getErrorMessage({
        response: { status: 403, data: { message: 'Accès refusé pour ce compte' } },
      })
    ).toBe('Accès refusé pour ce compte');
  });
});
