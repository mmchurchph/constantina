import { forwardRef } from 'react';

import { CertificateHeader } from '@/components/CertificateHeader';
import { MemberSex } from '@/enums/member';
import { formatDate, formatFancyDate } from '@/lib/helpers';
import { CertificateProps } from '@/types/certificate';

import styles from './StandardCertificate.module.scss';

export const StandardCertificate = forwardRef<HTMLDivElement, CertificateProps>(
  ({ member, record, type, officiant }, ref) => {
    const birthday = formatDate(member.birthDate);
    const birthplace = member.birthPlace ? ` in ${member.birthPlace}` : '';

    const godparents = record.godparents.filter(Boolean).join(', ');

    const middleName = member.middleName ? ` ${member.middleName}` : '';
    const suffix = member.suffix ? ` ${member.suffix}` : '';

    const officiantName = `${officiant.firstName} ${officiant.middleName} ${officiant.lastName}`;

    const parent2 = member.parent2 ? ` and ${member.parent2}` : '';
    const parents = `${member.parent1}${parent2}`;

    const recordDate = formatFancyDate(record.recordDate);

    return (
      <div className={styles.print} ref={ref}>
        <CertificateHeader />
        <h1>Certificate of {type}</h1>
        <p>This certifies that</p>
        <h3>{`${member.firstName}${middleName} ${member.lastName}${suffix}`}</h3>
        <p>
          the {member.sex === MemberSex.F ? 'daughter' : 'son'} of {parents}
        </p>
        <p>
          born on {birthday}
          {birthplace}
        </p>
        <p>Received</p>
        <h2>The Holy Sacrament of {type}</h2>
        <p>According to the Rite of Malayang Mananampalataya Church</p>
        <p>on the {recordDate}</p>
        <p>by Pastor {officiantName}</p>
        <p>Godparents: {godparents}</p>
      </div>
    );
  }
);

StandardCertificate.displayName = 'StandardCertificate';
