import { formatDate, MemberRecord, MemberRecordType } from '@mmchurchph/core';

import styles from './MemberRecordConfirmation.module.scss';

/** A summary of a record form, shown for review before saving. */
export const MemberRecordConfirmation = ({
  type,
  data,
  memberName,
  officiantName,
}: {
  type: MemberRecordType;
  data: Partial<MemberRecord>;
  memberName: string;
  officiantName: string;
}) => {
  return (
    <div className={styles.memberRecordConfirmation}>
      <h1>Review {type} Details:</h1>
      <h2>{memberName}</h2>
      <div className={styles.details}>
        <section>
          <p>
            <span>Officiant:</span>
            <span>{officiantName}</span>
          </p>
          <p>
            <span>{type} Date:</span>
            <span>{formatDate(data.record_date)}</span>
          </p>
        </section>
        <section>
          <p>
            <span>Record Book Number:</span>
            <span>{data.record_book}</span>
          </p>
          <p>
            <span>Record Book Page:</span>
            <span>{data.record_book_page}</span>
          </p>
          <p>
            <span>Record Book Line:</span>
            <span>{data.record_book_line}</span>
          </p>
        </section>
        <section>
          {data.godparents &&
            data.godparents
              .filter(g => g.trim() !== '')
              .map((godparent, index) => {
                return (
                  <p key={index}>
                    {index === 0 ? (
                      <span>Godparents:</span>
                    ) : (
                      <span>&nbsp;</span>
                    )}
                    <span>{godparent}</span>
                  </p>
                );
              })}
        </section>
      </div>
    </div>
  );
};
