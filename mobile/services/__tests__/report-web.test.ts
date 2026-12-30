import { Platform } from 'react-native';
import api from '../api';
import reports from '../report.service';

jest.mock('../api', () => ({
  get: jest.fn(),
  defaults: { baseURL: 'https://test.invalid/demo-api' },
}));
jest.mock('../auth.service', () => ({}));
jest.mock('expo-file-system/legacy', () => ({}));
jest.mock('expo-sharing', () => ({}));

it.each([
  ['pdf', 'application/pdf', 'rapport.pdf'],
  ['excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'rapport.xlsx'],
])(
  'downloads a %s blob with the current API client and selected period',
  async (format, type, filename) => {
    const anchor = { download: '', click: jest.fn(), remove: jest.fn() };
    const doc = { createElement: () => anchor, body: { appendChild: jest.fn() } };
    const before = {
      document: globalThis.document,
      os: Platform.OS,
      create: URL.createObjectURL,
      revoke: URL.revokeObjectURL,
    };
    jest.useFakeTimers();
    try {
      Object.assign(Platform, { OS: 'web' });
      Object.assign(globalThis, { document: doc });
      URL.createObjectURL = jest.fn(() => 'blob:example');
      URL.revokeObjectURL = jest.fn();
      (api.get as jest.Mock).mockResolvedValueOnce({ data: { size: 120, type } });
      const run = () =>
        format === 'pdf'
          ? reports.downloadPdfReport('g', 'Test', '2026-04-02', '2026-04-05')
          : reports.downloadExcelReport('g', 'Test', '2026-04-02', '2026-04-05');
      await run();
      expect(api.get).toHaveBeenCalledWith(
        'https://test.invalid/demo-api/groups/g/reports/' +
          format +
          '?startDate=2026-04-02&endDate=2026-04-05',
        { responseType: 'blob' }
      );
      expect(anchor.download).toBe('Test_' + filename);
      expect(anchor.click).toHaveBeenCalledTimes(1);
      expect(anchor.remove).toHaveBeenCalled();
      jest.runOnlyPendingTimers();
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:example');
      (api.get as jest.Mock).mockResolvedValueOnce({ data: { size: 42, type: 'text/html' } });
      await expect(run()).rejects.toThrow('invalide');
      expect(anchor.click).toHaveBeenCalledTimes(1);
    } finally {
      jest.useRealTimers();
      Object.assign(Platform, { OS: before.os });
      Object.assign(globalThis, { document: before.document });
      URL.createObjectURL = before.create;
      URL.revokeObjectURL = before.revoke;
    }
  }
);
