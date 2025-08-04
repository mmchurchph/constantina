import { forwardRef } from 'react';

import { CertificateHeader } from '@/components/CertificateHeader';
import { MemberSex } from '@/enums/member';
import { formatDate, formatFancyDate } from '@/lib/helpers';
import { CertificateProps } from '@/types/certificate';

import styles from './Certificate.module.scss';

export const Certificate = forwardRef<HTMLDivElement, CertificateProps>(
  ({ member, record, type, officiant, purpose }, ref) => {
    const birthday = formatDate(member.birthDate);
    const birthplace = member.birthPlace ? ` in ${member.birthPlace}` : '';

    const godparents = record.godparents.filter(Boolean).join(', ');

    const middleName = member.middleName ? ` ${member.middleName}` : '';
    const suffix = member.suffix ? ` ${member.suffix}` : '';

    const officiantName = `${officiant.firstName} ${officiant.middleName} ${officiant.lastName}`;

    const parent2 = member.parent2 ? ` and ${member.parent2}` : '';
    const parents = member.parent1 ? `${member.parent1}${parent2}` : null;

    const recordDate = formatFancyDate(record.recordDate);

    return (
      <div className={styles.print} ref={ref}>
        <CertificateHeader />
        <h1 className={styles.title}>Certificate of {type}</h1>
        <p className={styles.italic}>This certifies that</p>
        <h3>{`${member.firstName}${middleName} ${member.lastName}${suffix}`}</h3>
        <div className={styles.birth}>
          {parents && (
            <p>
              <span className={styles.italic}>
                the {member.sex === MemberSex.F ? 'daughter' : 'son'} of
              </span>{' '}
              {parents}
            </p>
          )}
          <p>
            <span className={styles.italic}>born on</span> {birthday}
            {birthplace}
          </p>
        </div>
        <p className={styles.italic}>Received</p>
        <h1 className={styles.sacrament}>The Holy Sacrament of {type}</h1>
        <p className={styles.italic}>
          According to the Rite of Malayang Mananampalataya Church
        </p>
        <div className={styles.recordInfo}>
          <p>
            <span className={styles.italic}>on the</span> {recordDate}
          </p>
          <p>
            <span className={styles.italic}>by</span> Pastor {officiantName}
          </p>
        </div>
        <p>
          <span className={styles.italic}>Godparents:</span> {godparents}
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
