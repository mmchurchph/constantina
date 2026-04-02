'use client';

import { createContext, ReactNode, useReducer } from 'react';

import { INITIAL_STATE } from '@/constants/defaults';
import { appReducer } from '@/lib/reducer';
import { AppContextType } from '@/types/context';

export const AppContext = createContext<AppContextType | undefined>(undefined);

/**
 * Provides `AppContext` to the component tree.
 *
 * @param children - Child components that may consume `useData`.
 */
export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(appReducer, INITIAL_STATE);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};
