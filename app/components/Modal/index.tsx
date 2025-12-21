import { INITIAL_STATE } from '@/constants/defaults';
import { useData } from '@/hooks';

import styles from './Modal.module.scss';

export const Modal = () => {
  const { modal, updateStateModal } = useData();

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div>{modal.content}</div>
        <div className={styles.buttonContainer}>
          {!modal.isError && (
            <button
              className={styles.close}
              onClick={() => updateStateModal(INITIAL_STATE.modal)}>
              Cancel
            </button>
          )}
          <button
            className={styles.confirm}
            onClick={() => {
              if (modal.onConfirm) modal.onConfirm();
              updateStateModal(INITIAL_STATE.modal);
            }}>
            {modal.isError ? 'Close' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
};
