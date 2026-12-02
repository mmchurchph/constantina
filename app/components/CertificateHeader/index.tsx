/* eslint-disable @next/next/no-img-element */
import logo from '@/images/mm-logo-black.jpeg';

import styles from './CertificateHeader.module.scss';

/** The church's logo, name and address at the top of a certificate. */
export const CertificateHeader = () => (
  <div className={styles.certificateHeader}>
    <img
      alt="MM Logo"
      className={styles.logo}
      height={68}
      src={logo.src}
      width={75}
    />
    <p>MALAYANG MANANAMPALATAYA CHURCH, INC.</p>
    <p>47B Tupas St. Morong, Rizal, Philippines </p>
  </div>
);
