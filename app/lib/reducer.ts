import { AppAction, AppState } from '@/types/context';

/**
 * Root reducer for the app-wide state.
 *
 * @param state - The current application state.
 * @param action - The dispatched action.
 * @returns The next application state.
 */
export const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_ADMIN':
      return {
        ...state,
        admin: action.payload,
      };
    case 'SET_CONFIGS':
      return {
        ...state,
        configs: action.payload,
      };
    case 'SET_MEMBER':
      return {
        ...state,
        member: action.payload,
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
