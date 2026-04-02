import { useContext } from 'react';

import { AppContext } from '@/lib/context';
import { AdminDocument } from '@/types/admin';
import { ConfigDocument } from '@/types/config';
import { MemberDocument } from '@/types/member';
import { OfficiantDocument } from '@/types/officiant';

export const useData = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useData must be used within an AppProvider');
  }

  const { state, dispatch } = context;

  const updateStateAdmin = (admin: AdminDocument | null) =>
    dispatch({ type: 'SET_ADMIN', payload: admin });

  const updateStateConfigs = (configs: ConfigDocument[]) =>
    dispatch({ type: 'SET_CONFIGS', payload: configs });

  const updateStateMember = (member: MemberDocument | null) =>
    dispatch({ type: 'SET_MEMBER', payload: member });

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
