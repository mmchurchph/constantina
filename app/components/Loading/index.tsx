import styles from './Loading.module.scss';

export const Loading = () => {
  return (
    <div className={styles.loading}>
      <div className={styles.dualRing}></div>
    </div>
  );
};
