import { Platform } from 'react-native';

export interface DemoAccount {
  fullName: string;
  role: string;
  email: string;
  password: string;
}

export const demoApi =
  Platform.OS === 'web' && typeof window !== 'undefined'
    ? window.location.origin + '/demo-api'
    : null;

export const isDemoEmail = (email?: string) =>
  Boolean(demoApi && email?.trim().toLowerCase().endsWith('@demo.badenya.test'));

export async function loadDemoAccounts(signal: AbortSignal): Promise<DemoAccount[]> {
  if (!demoApi) return [];
  const response = await fetch(demoApi + '/profiles.json', { signal, credentials: 'omit' });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json'))
    return [];
  const profiles = await response.json();
  if (!Array.isArray(profiles)) return [];
  return profiles.filter(
    p => typeof p?.email === 'string' && isDemoEmail(p.email) && typeof p.password === 'string'
  );
}
