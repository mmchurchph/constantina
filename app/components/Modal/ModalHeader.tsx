import { ReactNode } from 'react';

import styles from './Modal.module.scss';

interface ModalHeaderProps {
  children: ReactNode;
  className?: string;
}

export const ModalHeader = ({ children, className }: ModalHeaderProps) => {
  return (
    <header className={[styles.header, className].filter(Boolean).join(' ')}>
      {children}
    </header>
  );
};
