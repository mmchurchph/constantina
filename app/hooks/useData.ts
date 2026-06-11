import { useCallback, useContext } from 'react';

import type { Admin, Officiant } from '@mmchurchph/types';

import { AppContext } from '@/lib/context';
import { ConfigDocument } from '@/types/config';

export const useData = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useData must be used within an AppProvider');
  }

  const { state, dispatch } = context;

  const updateStateAdmin = useCallback(
    (admin: Admin | null) => dispatch({ type: 'SET_ADMIN', payload: admin }),
    [dispatch],
  );

  const updateStateConfigs = useCallback(
    (configs: ConfigDocument[]) => dispatch({ type: 'SET_CONFIGS', payload: configs }),
    [dispatch],
  );

  const updateStateOfficiants = useCallback(
    (officiants: Officiant[]) => dispatch({ type: 'SET_OFFICIANTS', payload: officiants }),
    [dispatch],
  );

  return {
    ...state,
    updateStateAdmin,
    updateStateConfigs,
    updateStateOfficiants,
  };
};
