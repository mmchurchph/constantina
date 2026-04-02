import { useContext } from 'react';

import { ModalContext } from '@/lib/modalContext';

/**
 * Provides access to the modal state and its setter.
 *
 * Must be used within a `ModalProvider`.
 *
 * @returns An object containing the current `modal` state and `setModal` to update it.
 * @throws If called outside of a `ModalProvider`.
 */
export const useModal = () => {
  const context = useContext(ModalContext);

  if (!context) {
    throw new Error('useModal must be used within a ModalProvider');
  }

  return context;
};
