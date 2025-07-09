import { AdminDocument } from '@/types/admin';

export type AppAction = {
  type: 'ADMIN_UPDATE';
  payload: AdminDocument | null;
};

export interface AppState {
  admin?: AdminDocument | null;
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
