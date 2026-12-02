import styles from './Loading.module.scss';

/** A spinner shown while a page loads or saves. */
export const Loading = () => {
  return (
    <div className={styles.loading}>
      <div className={styles.dualRing}></div>
    </div>
  );
};
