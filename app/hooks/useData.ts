import { useCallback, useContext } from 'react';

import { Admin, Officiant } from '@mmchurchph/core';

import { AppContext } from '@/lib/context';

/**
 * Reads the app state (the signed-in admin and the officiants) and updates
 * it. Must be used inside {@link AppProvider}.
 */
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

  const updateStateOfficiants = useCallback(
    (officiants: Officiant[]) =>
      dispatch({ type: 'SET_OFFICIANTS', payload: officiants }),
    [dispatch],
  );

  return {
    ...state,
    updateStateAdmin,
    updateStateOfficiants,
  };
};
