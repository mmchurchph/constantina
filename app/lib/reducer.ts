import { AppAction, AppState } from '@/types/context';

export const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'ADMIN_UPDATE':
      return {
        ...state,
        admin: action.payload,
      };
    default:
      return state;
  }
};
