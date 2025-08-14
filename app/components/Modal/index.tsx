import { useData } from '@/hooks';
import styles from './Modal.module.scss';

export const Modal = () => {
  const { modal, updateStateModal } = useData();

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.buttonContainer}>
          <button
            className={styles.close}
            onClick={() => updateStateModal({ isOpen: false })}>
            Back
          </button>
        </div>
        <div>{modal.content}</div>
      </div>
    </div>
  );
};
