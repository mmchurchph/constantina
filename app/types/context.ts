export type AppAction = {
  type: 'ADMIN_UPDATE';
  payload: string | null;
};

export interface AppState {
  admin?: string | null;
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}
