import { useData } from '@/hooks';
import styles from './Modal.module.scss';

export const Modal = () => {
  const { modal, updateStateModal } = useData();

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div>{modal.content}</div>
        <div className={styles.buttonContainer}>
          <button
            className={styles.close}
            onClick={() =>
              updateStateModal({ isOpen: false, onConfirm: null })
            }>
            Cancel
          </button>
          <button
            className={styles.confirm}
            onClick={() => {
              if (modal.onConfirm) modal.onConfirm();
              updateStateModal({ isOpen: false, onConfirm: null });
            }}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};
