import { isDemoEmail } from '@/services/demo';
import { useAuthStore } from './authStore';

export const useReadOnlyDemo = () => useAuthStore(state => isDemoEmail(state.user?.email));
