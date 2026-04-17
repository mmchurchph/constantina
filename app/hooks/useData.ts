import { useContext } from 'react';
import type { Admin, Officiant } from '@mmchurchph/types';

import { AppContext } from '@/lib/context';
import { ConfigDocument } from '@/types/config';

/**
 * Provides access to the app-wide domain state and its update functions.
 *
 * Must be used within an `AppProvider`.
 *
 * @returns The current `AppState` spread alongside dispatcher functions for each slice.
 * @throws If called outside of an `AppProvider`.
 */
export const useData = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useData must be used within an AppProvider');
  }

  const { state, dispatch } = context;

  /** Sets or clears the active admin. */
  const updateStateAdmin = (admin: Admin | null) =>
    dispatch({ type: 'SET_ADMIN', payload: admin });

  /** Replaces the full list of config documents. */
  const updateStateConfigs = (configs: ConfigDocument[]) =>
    dispatch({ type: 'SET_CONFIGS', payload: configs });

  /** Replaces the full list of officiant documents. */
  const updateStateOfficiants = (officiants: Officiant[]) =>
    dispatch({ type: 'SET_OFFICIANTS', payload: officiants });

  return {
    ...state,
    updateStateAdmin,
    updateStateConfigs,
    updateStateOfficiants,
  };
};
