import { useCallback, useContext } from 'react';

import { AppContext } from '@/lib/context';
import { AdminDocument } from '@/types/admin';
import { MemberDocument } from '@/types/member';

export const useData = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useData must be used within an AppProvider');
  }

  const { state, dispatch } = context;

  const updateStateAdmin = useCallback(
    (admin: AdminDocument | null) => {
      dispatch({ type: 'SET_ADMIN', payload: admin });
    },
    [dispatch]
  );

  const updateStateMember = useCallback(
    (member: MemberDocument | null) => {
      dispatch({ type: 'SET_MEMBER', payload: member });
    },
    [dispatch]
  );

  const updateStateRegistryNumber = useCallback(
    (value: string | null) => {
      dispatch({ type: 'SET_REGISTRY_NUMBER', payload: value });
    },
    [dispatch]
  );

  return {
    ...state,
    updateStateAdmin,
    updateStateMember,
    updateStateRegistryNumber,
  };
};
