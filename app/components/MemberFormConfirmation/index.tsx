import {
  formatDate,
  formatPersonName,
  Member,
  PersonName,
} from '@mmchurchph/core';

import styles from './MemberFormConfirmation.module.scss';

/** A summary of a member form, shown for review before saving. */
export const MemberFormConfirmation = ({ data }: { data: Partial<Member> }) => {
  return (
    <div className={styles.memberFormConfirmation}>
      <h1>Review Details:</h1>
      {/* The form may still be incomplete; empty name parts are skipped */}
      <h2>{formatPersonName(data as PersonName)}</h2>
      <div className={styles.details}>
        <p>
          <span>Registry Number:</span>
          <span>{data.registry_number}</span>
        </p>
        <p>
          <span>Birthday:</span>
          <span>{formatDate(data.birth_date)}</span>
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
