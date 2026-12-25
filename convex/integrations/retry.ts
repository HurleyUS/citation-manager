/**
 * Retry transient integration failures only.
 * Client 4xx responses other than 429 fail immediately so tests and workers
 * do not sit through exponential backoff on permanent errors.
 */
export const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  initialDelayMs = 1000,
): Promise<T> => {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (!isRetryableIntegrationError(lastError.message) || attempt === maxRetries - 1) {
        throw lastError;
      }

      const delayMs = initialDelayMs * 2 ** attempt;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError || new Error("Max retries exceeded");
};

export function isRetryableIntegrationError(message: string): boolean {
  if (/\b429\b/.test(message) || /rate limited/i.test(message)) {
    return true;
  }

  if (/\b4\d\d\b/.test(message)) {
    return false;
  }

  if (
    /Bad Request/i.test(message) ||
    /Invalid (Yelp API key|Facebook access token|location data|page data)/i.test(message) ||
    /Authentication failed/i.test(message) ||
    /Business not found/i.test(message)
  ) {
    return false;
  }

  return true;
}
