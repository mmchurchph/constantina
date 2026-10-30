import { useModal } from '@/hooks';
import { MODAL_INITIAL_STATE } from '@/lib/modalContext';

import styles from './Modal.module.scss';

export const Modal = () => {
  const { modal, setModal } = useModal();

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div>{modal.content}</div>
        <div className={styles.buttonContainer}>
          {!modal.isError && (
            <button
              className={styles.close}
              onClick={() => setModal(MODAL_INITIAL_STATE)}>
              Cancel
            </button>
          )}
          <button
            className={styles.confirm}
            onClick={() => {
              if (modal.onConfirm) modal.onConfirm();
              setModal(MODAL_INITIAL_STATE);
            }}>
            {modal.isError ? 'Close' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
};
