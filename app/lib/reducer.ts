import { AppAction, AppState } from '@/types/context';

/** Applies an {@link AppAction} to the app state. */
export const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_ADMIN':
      return {
        ...state,
        admin: action.payload,
      };
    case 'SET_OFFICIANTS':
      return {
        ...state,
        officiants: action.payload,
      };
    default:
      return state;
  }
};
