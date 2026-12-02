import { Admin, Officiant } from '@mmchurchph/core';

/** An update to the app state. */
export type AppAction =
  | { type: 'SET_ADMIN'; payload: Admin | null }
  | { type: 'SET_OFFICIANTS'; payload: Officiant[] };

/** State shared across pages: the signed-in admin and the officiants. */
export interface AppState {
  admin: Admin | null;
  officiants: Officiant[];
}

/** The value of the app context: its state and a way to update it. */
export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
