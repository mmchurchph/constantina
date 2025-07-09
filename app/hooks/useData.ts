import { useCallback, useContext } from 'react';
import { AppContext } from '@/lib/context';
import { AdminDocument } from '@/types/admin';

export const useData = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useData must be used within an AppProvider');
  }

  const { state, dispatch } = context;

  const updateAdmin = useCallback(
    (admin: AdminDocument | null) => {
      dispatch({ type: 'ADMIN_UPDATE', payload: admin });
    },
    [dispatch]
  );

  return {
    ...state,
    updateAdmin,
  };
};
