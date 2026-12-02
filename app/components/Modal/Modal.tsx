'use client';

import { MouseEvent, ReactNode, useEffect, useRef } from 'react';

import styles from './Modal.module.scss';

interface ModalProps {
  children: ReactNode;
  className?: string;
  closeOnBackdropClick?: boolean;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * A native dialog, shown while `isOpen` is true. Escape, a backdrop click and
 * its buttons all close it through `onClose`.
 */
export const Modal = ({
  children,
  className,
  closeOnBackdropClick = true,
  isOpen,
  onClose,
}: ModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  const handleBackdropClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (!closeOnBackdropClick || e.target !== e.currentTarget) return;

    e.currentTarget.close();
  };

  return (
    <dialog
      ref={dialogRef}
      className={[styles.dialog, className].filter(Boolean).join(' ')}
      onClick={handleBackdropClick}
      onClose={onClose}>
      <div className={styles.inner}>{children}</div>
    </dialog>
  );
};
