/**
 * Extract error message from various error types
 */
export function getErrorMessage(error: unknown): string {
  const request = error as {
    response?: { status?: number; data?: { message?: unknown } };
    message?: unknown;
  } | null;
  const status = typeof request?.response?.status === 'number' ? request.response.status : undefined;
  const apiMessage = request?.response?.data?.message;
  const rawMessage =
    typeof apiMessage === 'string' && apiMessage.trim()
      ? apiMessage
      : error instanceof Error
        ? error.message
        : undefined;
  const technical =
    !rawMessage || /request failed with status code|\b(?:401|403|503)\b/i.test(rawMessage);

  const authGeneric = /^(?:unauthorized|forbidden|invalid token|token expired)$/i.test(
    (rawMessage || '').trim()
  );
  if (technical || authGeneric) {
    if (status === 401 || /\b401\b/.test(rawMessage || '')) {
      return 'Votre session a expiré. Veuillez vous reconnecter.';
    }
    if (status === 403 || /\b403\b/.test(rawMessage || '')) {
      return 'Votre compte ne permet pas cette action.';
    }
  }
  if (status === 503 && technical) {
    return 'Service temporairement indisponible. Veuillez réessayer plus tard.';
  }
  if (rawMessage && !technical) return rawMessage;
  if (rawMessage && !status) return rawMessage;
  return 'An unknown error occurred';
}
