import type { Admin, Officiant } from '@mmchurchph/types';

import { ConfigDocument } from '@/types/config';

export type AppAction =
  | { type: 'SET_ADMIN'; payload: Admin | null }
  | { type: 'SET_CONFIGS'; payload: ConfigDocument[] }
  | { type: 'SET_OFFICIANTS'; payload: Officiant[] };

export interface AppState {
  admin: Admin | null;
  configs: ConfigDocument[];
  officiants: Officiant[];
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
