import type { Admin } from '@mmchurchph/types';

const SESSION_KEY = 'constantina-admin';

/**
 * Reads the admin session from `sessionStorage`.
 *
 * @returns The stored `Admin`, or `null` if absent or unreadable.
 */
export const getAdminSession = (): Admin | null => {
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    return saved ? (JSON.parse(saved) as Admin) : null;
  } catch {
    return null;
  }
};

/**
 * Writes or clears the admin session in `sessionStorage`.
 *
 * @param admin - The admin document to persist, or `null` to remove the session.
 */
export const setAdminSession = (admin: Admin | null): void => {
  if (admin === null) {
    sessionStorage.removeItem(SESSION_KEY);
  } else {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(admin));
  }
};
