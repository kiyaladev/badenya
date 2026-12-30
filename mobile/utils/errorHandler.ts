import { getErrorStatus } from './apiResponse';

export function getErrorMessage(
  error: unknown,
  defaultMessage = 'Une erreur est survenue'
): string {
  const request = error as {
    config?: { url?: string };
    response?: { data?: { message?: unknown } };
    message?: unknown;
  } | null;
  const status = getErrorStatus(error);
  const message = request?.response?.data?.message ?? request?.message;
  const technical =
    typeof message !== 'string' ||
    !message ||
    /request failed with status code|\b(?:401|403)\b/i.test(message);
  if (status === 401) {
    return request?.config?.url?.endsWith('/auth/login')
      ? 'Adresse e-mail ou mot de passe incorrect.'
      : 'Votre session a expiré. Veuillez vous reconnecter.';
  }
  if (status === 403 && (technical || /unauthori[sz]ed|forbidden/i.test(String(message))))
    return 'Votre compte ne permet pas cette action.';
  if (status === 503 && technical)
    return 'Service temporairement indisponible. Veuillez réessayer plus tard.';
  return technical ? defaultMessage : message;
}
