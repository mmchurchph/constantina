'use client';

import { ReactNode } from 'react';

import { Modal } from './Modal';
import { ModalBody } from './ModalBody';
import { ModalFooter } from './ModalFooter';

import styles from './Modal.module.scss';

interface ConfirmModalProps {
  cancelLabel?: string;
  children: ReactNode;
  confirmLabel?: string;
  isConfirmDisabled?: boolean;
  isError?: boolean;
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
}

/**
 * A {@link Modal} with Cancel and Confirm buttons, or a single Close button for
 * errors (`isError`).
 */
export const ConfirmModal = ({
  cancelLabel = 'Cancel',
  children,
  confirmLabel,
  isConfirmDisabled = false,
  isError = false,
  isOpen,
  onClose,
  onConfirm,
}: ConfirmModalProps) => {
  const handleConfirm = () => {
    if (!isError) onConfirm?.();

    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalBody>{children}</ModalBody>
      <ModalFooter className={isError ? styles.footerCentered : undefined}>
        {!isError && (
          <button type="button" onClick={onClose}>
            {cancelLabel}
          </button>
        )}
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isConfirmDisabled}>
          {confirmLabel ?? (isError ? 'Close' : 'Confirm')}
        </button>
      </ModalFooter>
    </Modal>
  );
};
