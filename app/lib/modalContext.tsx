'use client';

import { createContext, ReactNode, useState } from 'react';

import { ModalState } from '@/types/modal';

/** Default closed state for the modal. */
export const MODAL_INITIAL_STATE: ModalState = {
  isOpen: false,
  isError: false,
  content: null,
  onConfirm: null,
};

interface ModalContextType {
  modal: ModalState;
  setModal: (modal: ModalState) => void;
}

export const ModalContext = createContext<ModalContextType | undefined>(undefined);

/**
 * Provides `ModalContext` to the component tree.
 *
 * @param children - Child components that may consume `useModal`.
 */
export const ModalProvider = ({ children }: { children: ReactNode }) => {
  const [modal, setModal] = useState<ModalState>(MODAL_INITIAL_STATE);

  return (
    <ModalContext.Provider value={{ modal, setModal }}>
      {children}
    </ModalContext.Provider>
  );
};
