import { AppAction, AppState } from '@/types/context';

export const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_ADMIN':
      return {
        ...state,
        admin: action.payload,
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
    case 'SET_REGISTRY_NUMBER':
      return {
        ...state,
        registryNumber: action.payload,
      };
    default:
      return state;
  }
};
