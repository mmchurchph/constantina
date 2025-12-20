import { MemberDocument } from '@/types/member';
import { formatDate } from '@/lib/helpers';

import styles from './MemberFormConfirmation.module.scss';

export const MemberFormConfirmation = ({
  data,
}: {
  data: Partial<MemberDocument>;
}) => {
  return (
    <div className={styles.memberFormConfirmation}>
      <h1>Review Details:</h1>
      <h2>
        {data.firstName} {data.middleName} {data.lastName} {data.suffix}
      </h2>
      <div className={styles.details}>
        <p>
          <span>Registry Number:</span>
          <span>{data.registryNumber}</span>
        </p>
        <p>
          <span>Birthday:</span>
          <span>{data.birthDate && formatDate(data.birthDate)}</span>
        </p>
        <p>
          <span>Birth Place:</span>
          <span>{data.birthPlace}</span>
        </p>
        <p>
          <span>Sex:</span>
          <span>{data.sex}</span>
        </p>
        <p>
          <span>Parent:</span>
          <span>{data.parent1}</span>
        </p>
        <p>
          <span>Parent:</span>
          <span>{data.parent2}</span>
        </p>
      </div>
    </div>
  );
};
