'use client';

import { createContext, ReactNode, useReducer } from 'react';

import { INITIAL_STATE } from '@/constants/defaults';
import { appReducer } from '@/lib/reducer';
import { AppContextType } from '@/types/context';

/** The app state context. Read it through {@link useData}. */
export const AppContext = createContext<AppContextType | undefined>(undefined);

/** Provides the app state to every page. */
export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(appReducer, INITIAL_STATE);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};
