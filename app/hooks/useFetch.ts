import { useCallback, useState } from 'react';

import { useData } from './useData';

/**
 * The outcome of a request: its data, or an error message to show the user,
 * with the response status if there was a response. `lockedUntil` is set when
 * code entry is locked.
 */
export type FetchResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status?: number; lockedUntil?: string };

const GENERIC_ERROR = 'Please try again later.';

// Expected errors (4xx) carry a message written for the user. Anything else
// (5xx, a network failure) gets a generic one.
const getErrorBody = async (
  response: Response,
): Promise<{ error: string; lockedUntil?: string }> => {
  if (response.status >= 500) return { error: GENERIC_ERROR };

  try {
    const { error, lockedUntil } = await response.json();

    return {
      error: typeof error === 'string' ? error : GENERIC_ERROR,
      lockedUntil,
    };
  } catch {
    return { error: GENERIC_ERROR };
  }
};

const jsonInit = (method: string, payload: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ payload }),
});

/**
 * Sends requests to the app's API routes. Each call resolves to a
 * {@link FetchResult} instead of throwing. A 401 means the admin's session has
 * ended, so the admin is cleared and the home page asks for a code again.
 */
export const useFetch = () => {
  const { updateStateAdmin } = useData();

  // A count, not a flag: pages send several requests at once, and isLoading
  // should stay true until the last one finishes
  const [loadingCount, setLoadingCount] = useState(0);

  const request = useCallback(
    async <T>(url: string, init?: RequestInit): Promise<FetchResult<T>> => {
      setLoadingCount(count => count + 1);

      try {
        const response = await fetch(url, init);

        if (response.status === 401) updateStateAdmin(null);

        if (!response.ok) {
          return {
            ok: false,
            status: response.status,
            ...(await getErrorBody(response)),
          };
        }

        return { ok: true, data: (await response.json()) as T };
      } catch {
        return { ok: false, error: GENERIC_ERROR };
      } finally {
        setLoadingCount(count => count - 1);
      }
    },
    [updateStateAdmin],
  );

  const fetchDelete = useCallback(
    <T>(url: string) => request<T>(url, { method: 'DELETE' }),
    [request],
  );

  const fetchGet = useCallback(<T>(url: string) => request<T>(url), [request]);

  const fetchPatch = useCallback(
    <T, P = Partial<T>>(url: string, payload: P) =>
      request<T>(url, jsonInit('PATCH', payload)),
    [request],
  );

  const fetchPost = useCallback(
    <T, P = Partial<T>>(url: string, payload: P) =>
      request<T>(url, jsonInit('POST', payload)),
    [request],
  );

  return {
    isLoading: loadingCount > 0,
    fetchDelete,
    fetchGet,
    fetchPatch,
    fetchPost,
  };
};
