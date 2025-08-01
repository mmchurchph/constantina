import Image from 'next/image';
import logo from '@/images/mm-logo-black.jpeg';

import styles from './CertificateHeader.module.scss';

export const CertificateHeader = () => (
  <div>
    <Image
      alt="MM Logo"
      className={styles.logo}
      height={100}
      priority
      src={logo}
      width={100}
    />
    <h1>MALAYANG MANANAMPALATAYA CHURCH, INC.</h1>
    <p>47B Tupas St. Morong, Rizal, Philippines </p>
  </div>
);
