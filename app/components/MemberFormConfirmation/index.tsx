import { MemberDocument } from '@mmchurchph/models';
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
        {data.first_name} {data.middle_name} {data.last_name} {data.suffix}
      </h2>
      <div className={styles.details}>
        <p>
          <span>Registry Number:</span>
          <span>{data.registry_number}</span>
        </p>
        <p>
          <span>Birthday:</span>
          <span>{data.birth_date && formatDate(data.birth_date)}</span>
        </p>
        <p>
          <span>Birth Place:</span>
          <span>{data.birth_place}</span>
        </p>
        <p>
          <span>Sex:</span>
          <span>{data.sex}</span>
        </p>
        <p>
          <span>Parent:</span>
          <span>{data.parents?.[0]}</span>
        </p>
        <p>
          <span>Parent:</span>
          <span>{data.parents?.[1]}</span>
        </p>
      </div>
    </div>
  );
};
