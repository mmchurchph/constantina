import { forwardRef } from 'react';

import { CertificateHeader } from '@/components/CertificateHeader';
import { MemberSex } from '@/constants/member';
import { formatDate, formatFancyDate, formatMemberName } from '@/lib/helpers';
import { CertificateProps } from '@/types/certificate';

import styles from './Certificate.module.scss';

export const Certificate = forwardRef<HTMLDivElement, CertificateProps>(
  ({ member, minister, record, type, officiant, purpose }, ref) => {
    return (
      <div className={styles.print} ref={ref}>
        <CertificateHeader />
        <h1 className={styles.title}>Certificate of {type}</h1>
        <p className={styles.italic}>This certifies that</p>
        <h3>{formatMemberName(member)}</h3>
        <div className={styles.birth}>
          {member.parents?.[0] && (
            <p>
              <span className={styles.italic}>
                the {member.sex === MemberSex.F ? 'daughter' : 'son'} of
              </span>{' '}
              {member.parents[0]}
              {member.parents[1] ? ` and ${member.parents[1]}` : ''}
            </p>
          )}
          <p>
            <span className={styles.italic}>born on</span>{' '}
            {formatDate(member.birth_date)}
            {member.birth_place ? ` in ${member.birth_place}` : ''}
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
            {formatFancyDate(record.record_date)}
          </p>
          <p>
            <span className={styles.italic}>by</span> Pastor {officiant}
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
              {record.record_book && (
                <p>
                  Record Book {record.record_book}, Page {record.record_book_page},
                  Line {record.record_book_line}
                </p>
              )}
              <p>Record ID: {record.record_id}</p>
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
            <p>Pastor {minister}</p>
            <p>Church Minister</p>
          </div>
        </div>
      </div>
    );
  },
);

Certificate.displayName = 'Certificate';
