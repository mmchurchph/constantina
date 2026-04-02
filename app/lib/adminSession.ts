import { AdminDocument } from '@/types/admin';

const SESSION_KEY = 'constantina-admin';

export const getAdminSession = (): AdminDocument | null => {
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    return saved ? (JSON.parse(saved) as AdminDocument) : null;
  } catch {
    return null;
  }
};

export const setAdminSession = (admin: AdminDocument | null): void => {
  if (admin === null) {
    sessionStorage.removeItem(SESSION_KEY);
  } else {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(admin));
  }
};
