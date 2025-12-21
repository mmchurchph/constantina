import { ReactElement } from 'react';

export interface ModalState {
  isOpen: boolean;
  isError: boolean;
  content: ReactElement | null;
  onConfirm: (() => void) | null;
}
