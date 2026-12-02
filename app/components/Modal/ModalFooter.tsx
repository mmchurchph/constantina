import { ReactNode } from 'react';

import styles from './Modal.module.scss';

interface ModalFooterProps {
  children: ReactNode;
  className?: string;
}

/** The footer section of a {@link Modal}, for its buttons. */
export const ModalFooter = ({ children, className }: ModalFooterProps) => {
  return (
    <footer className={[styles.footer, className].filter(Boolean).join(' ')}>
      {children}
    </footer>
  );
};
