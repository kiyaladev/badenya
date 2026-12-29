import { Platform } from 'react-native';
import { Alert } from '@/services/dialog.service';
import { shareText } from '../shareInvite';

jest.mock('@/services/dialog.service', () => ({
  Alert: { alert: jest.fn() },
}));
jest.mock('@/services/group.service', () => ({
  __esModule: true,
  default: { invitationCode: jest.fn() },
}));
jest.mock('@/constants/labels', () => ({ getGroupTypeLabel: (type: string) => type }));

describe('Partage web des invitations', () => {
  const originalNavigator = (globalThis as { navigator?: unknown }).navigator;
  const originalOS = Platform.OS;

  beforeEach(() => {
    jest.clearAllMocks();
    (Platform as { OS: string }).OS = 'web';
  });

  afterEach(() => {
    (Platform as { OS: string }).OS = originalOS;
    Object.defineProperty(globalThis, 'navigator', {
      value: originalNavigator,
      configurable: true,
      writable: true,
    });
  });

  it('utilise navigator.share quand il est disponible', async () => {
    const share = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis, 'navigator', {
      value: { share, clipboard: { writeText: jest.fn() } },
      configurable: true,
      writable: true,
    });
    expect(await shareText('Invitation', 'Message')).toBe('shared');
    expect(share).toHaveBeenCalledWith({ title: 'Invitation', text: 'Message' });
  });

  it('copie le message quand le navigateur refuse Web Share', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        share: jest.fn().mockRejectedValue(new TypeError('share unsupported')),
        clipboard: { writeText },
      },
      configurable: true,
      writable: true,
    });
    expect(await shareText('Invitation', 'Message')).toBe('copied');
    expect(writeText).toHaveBeenCalledWith('Message');
    expect(Alert.alert).toHaveBeenCalledWith(
      'Message copié',
      expect.stringContaining('presse-papiers')
    );
  });
});
