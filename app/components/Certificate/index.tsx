import { forwardRef } from 'react';

import { CertificateHeader } from '@/components/CertificateHeader';
import { MemberSex } from '@/enums/member';
import { formatDate, formatFancyDate, formatMemberName } from '@/lib/helpers';
import { CertificateProps } from '@/types/certificate';

import styles from './Certificate.module.scss';
import { formatOfficiantName } from '@/lib/helpers/formatOfficiantName';

export const Certificate = forwardRef<HTMLDivElement, CertificateProps>(
  ({ member, record, type, officiant, purpose }, ref) => {
    return (
      <div className={styles.print} ref={ref}>
        <CertificateHeader />
        <h1 className={styles.title}>Certificate of {type}</h1>
        <p className={styles.italic}>This certifies that</p>
        <h3>{formatMemberName(member)}</h3>
        <div className={styles.birth}>
          {member.parent1 && (
            <p>
              <span className={styles.italic}>
                the {member.sex === MemberSex.F ? 'daughter' : 'son'} of
              </span>{' '}
              {member.parent1}
              {member.parent2 ? ` and ${member.parent2}` : ''}
            </p>
          )}
          <p>
            <span className={styles.italic}>born on</span>{' '}
            {formatDate(member.birthDate)}
            {member.birthPlace ? ` in ${member.birthPlace}` : ''}
          </p>
        </div>
        <p className={styles.italic}>Received</p>
        <h1 className={styles.sacrament}>The Holy Sacrament of {type}</h1>
        <p className={styles.italic}>
          According to the Rite of Malayang Mananampalataya Church
        </p>
        <div className={styles.recordInfo}>
          <p>
            <span className={styles.italic}>on the</span>{' '}
            {formatFancyDate(record.recordDate)}
          </p>
          <p>
            <span className={styles.italic}>by</span> Pastor{' '}
            {formatOfficiantName(officiant)}
          </p>
        </div>
        <p>
          <span className={styles.italic}>Godparents:</span>{' '}
          {record.godparents.filter(Boolean).join(', ')}
        </p>
        {purpose && (
          <div className={styles.purpose}>
            <div className={styles.details}>
              <p>As recorded in {type} Records</p>
              <p>
                Record Book {record.recordBook}, Page {record.recordBookPage},
                Line {record.recordBookLine}
              </p>
              <p>Record ID: {record.recordId}</p>
            </div>
            <div className={styles.issued}>
              <p>Date Issued: {formatDate(new Date())}</p>
              <p>Purpose: {purpose}</p>
            </div>
          </div>
        )}
        <div className={styles.seal}>
          <p>Dry Seal of the Church</p>
          <div>
            <p>Pastor Norberto C. Solano</p>
            <p>Church Minister</p>
          </div>
        </div>
      </div>
    );
  }
);

Certificate.displayName = 'Certificate';
