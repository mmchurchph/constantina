import Link from 'next/link';
import html2pdf from 'html2pdf.js';
import { RefObject, useRef } from 'react';

import { Certificate } from '@/components/Certificate';
import { formatDate } from '@/lib/helpers';
import { RecordProps } from '@/types/records';

import styles from './Record.module.scss';

export const Record = ({ type, member, record, officiant }: RecordProps) => {
  const recordRef = useRef<HTMLDivElement>(null);
  const recordExtRef = useRef<HTMLDivElement>(null);

  const download = async (printRef: RefObject<HTMLDivElement | null>) => {
    console.log('download', !!printRef.current);
    if (!printRef.current) return;

    html2pdf()
      .set({
        filename: `${type}-${member.lastName.split(' ').join('-')}.pdf`,
        jsPDF: {
          unit: 'mm',
          format: [210, 297], // A4 in mm
          orientation: 'portrait',
        },
        html2canvas: {
          scale: 3, // 3× normal = ~300 DPI
        },
        margin: 0,
      })
      .from(printRef.current)
      .save();
  };

  let recordDate = null;
  let officiantName = null;

  if (record) recordDate = formatDate(record.recordDate, true);

  if (officiant) {
    officiantName = `${officiant.lastName}, ${officiant.firstName} ${officiant.middleName}`;
  }

  return (
    <section className={styles.record}>
      <h3>{type.toUpperCase()}</h3>
      {record && (
        <div>
          <p className={styles.id}>Record ID: {record.recordId}</p>
          {officiant && <p>Officiant: {officiantName}</p>}
          {recordDate && <p>Record Date: {recordDate}</p>}
          <p>
            Record Book {record.recordBook ?? 'n/a'} • Book Page{' '}
            {record.recordBookPage ?? 'n/a'} • Page Line{' '}
            {record.recordBookLine ?? 'n/a'}
          </p>
          <p className={styles.godparents}>Godparents:</p>
          <p>{record.godparents.filter(Boolean).join(', ')}</p>
          <div className={styles.actions}>
            <button className={styles.link} onClick={() => download(recordRef)}>
              Standard Certificate PDF
            </button>
            <button
              className={styles.link}
              onClick={() => download(recordExtRef)}>
              Extended Certificate PDF
            </button>
          </div>
          <Link className={styles.link} href={`/edit/${type.toLowerCase()}`}>
            Edit {type}
          </Link>
          {officiant && (
            <div className={styles.hidden}>
              <Certificate
                member={member}
                record={record}
                type={type}
                officiant={officiant}
                ref={recordRef}
              />
            </div>
          )}
          {officiant && (
            <div className={styles.hidden}>
              <Certificate
                member={member}
                record={record}
                type={type}
                officiant={officiant}
                ref={recordExtRef}
                purpose="Travel"
              />
            </div>
          )}
        </div>
      )}
      {!record && (
        <div>
          <p className={styles.id}>Record ID: None</p>
          <p>No record found.</p>
          <div className={styles.actions}>
            <Link
              className={styles.link}
              href={`/create/${type.toLowerCase()}`}>
              Add {type}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
};
