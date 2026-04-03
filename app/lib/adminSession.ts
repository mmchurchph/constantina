import { AdminDocument } from '@mmchurchph/models';

const SESSION_KEY = 'constantina-admin';

/**
 * Reads the admin session from `sessionStorage`.
 *
 * @returns The stored `AdminDocument`, or `null` if absent or unreadable.
 */
export const getAdminSession = (): AdminDocument | null => {
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    return saved ? (JSON.parse(saved) as AdminDocument) : null;
  } catch {
    return null;
  }
};

/**
 * Writes or clears the admin session in `sessionStorage`.
 *
 * @param admin - The admin document to persist, or `null` to remove the session.
 */
export const setAdminSession = (admin: AdminDocument | null): void => {
  if (admin === null) {
    sessionStorage.removeItem(SESSION_KEY);
  } else {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(admin));
  }
};
