'use client';

import { createContext, ReactNode, useReducer } from 'react';

import { INITIAL_STATE } from '@/constants/defaults';
import { AppContextType } from '@/types/context';

import { appReducer } from './reducer';

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(appReducer, INITIAL_STATE);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};
