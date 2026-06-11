import type { Admin } from '@mmchurchph/types';

const SESSION_KEY = 'constantina-admin';

export const getAdminSession = (): Admin | null => {
  try {
    const saved = localStorage.getItem(SESSION_KEY);
    return saved ? (JSON.parse(saved) as Admin) : null;
  } catch {
    return null;
  }
};

export const setAdminSession = (admin: Admin | null): void => {
  if (admin === null) {
    localStorage.removeItem(SESSION_KEY);
  } else {
    localStorage.setItem(SESSION_KEY, JSON.stringify(admin));
  }
};
