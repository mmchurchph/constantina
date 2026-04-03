import { useContext } from 'react';

import { AppContext } from '@/lib/context';
import { AdminDocument } from '@mmchurchph/models';
import { ConfigDocument } from '@/types/config';
import { MemberDocument } from '@/types/member';
import { OfficiantDocument } from '@/types/officiant';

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
  const updateStateAdmin = (admin: AdminDocument | null) =>
    dispatch({ type: 'SET_ADMIN', payload: admin });

  /** Replaces the full list of config documents. */
  const updateStateConfigs = (configs: ConfigDocument[]) =>
    dispatch({ type: 'SET_CONFIGS', payload: configs });

  /** Sets or clears the currently selected member. */
  const updateStateMember = (member: MemberDocument | null) =>
    dispatch({ type: 'SET_MEMBER', payload: member });

  /** Replaces the full list of officiant documents. */
  const updateStateOfficiants = (officiants: OfficiantDocument[]) =>
    dispatch({ type: 'SET_OFFICIANTS', payload: officiants });

  return {
    ...state,
    updateStateAdmin,
    updateStateConfigs,
    updateStateMember,
    updateStateOfficiants,
  };
};
