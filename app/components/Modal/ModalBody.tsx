import { ReactNode } from 'react';

import styles from './Modal.module.scss';

interface ModalBodyProps {
  children: ReactNode;
  className?: string;
}

/** The body section of a {@link Modal}. */
export const ModalBody = ({ children, className }: ModalBodyProps) => {
  return (
    <div className={[styles.body, className].filter(Boolean).join(' ')}>
      {children}
    </div>
  );
};
