import { AppState } from '@/types/context';

export const INITIAL_STATE: AppState = {
  admin: null,
  member: null,
  modal: {
    isOpen: false,
    isError: false,
    content: null,
    onConfirm: null,
  },
  officiants: [],
};
