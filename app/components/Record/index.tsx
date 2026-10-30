import Link from 'next/link';

import { useRef, useState } from 'react';
import type { RefObject } from 'react';

import { Certificate } from '@/components/Certificate';
import { EditIcon } from '@/components/Icons';
import { ConfirmModal } from '@/components/Modal';
import { formatDate } from '@/lib/helpers';
import { RecordProps } from '@/types/records';

import styles from './Record.module.scss';

const MAX_GODPARENTS = 4;

export const Record = ({
  member,
  minister,
  officiant,
  record,
  type,
}: RecordProps) => {
  const recordRef = useRef<HTMLDivElement>(null);
  const recordExtRef = useRef<HTMLDivElement>(null);

  const [purpose, setPurpose] = useState('');
  const [isPurposeOpen, setIsPurposeOpen] = useState(false);

  const godparents = record?.godparents.filter(Boolean) ?? [];

  const download = async (printRef: RefObject<HTMLDivElement | null>) => {
    if (!printRef.current) return;

    const html2pdf = (await import('html2pdf.js')).default;

    html2pdf()
      .set({
        filename: `${type}-${member.last_name.replaceAll(' ', '-')}.pdf`,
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

  const openExtendedDownload = () => {
    setPurpose('');
    setIsPurposeOpen(true);
  };

  return (
    <section className={styles.record}>
      <div className={styles.header}>
        <h3>{type.toUpperCase()}</h3>
        {record && (
          <Link
            className="iconButton"
            href={`/edit/${type.toLowerCase()}/${record.record_id}`}
            aria-label="Edit"
            title="Edit">
            <EditIcon />
          </Link>
        )}
      </div>
      {record ? (
        <div>
          <p className={styles.id}>Record ID: {record.record_id}</p>
          {officiant && <p>Officiant: {officiant}</p>}
          <p>Date: {formatDate(record.record_date, true)}</p>
          <p className={styles.bookInfo}>
            Record Book {record.record_book ?? 'n/a'} • Book Page{' '}
            {record.record_book_page ?? 'n/a'} • Page Line{' '}
            {record.record_book_line ?? 'n/a'}
          </p>
          <p className={styles.godparents}>Godparents:</p>
          <p className={styles.godparentList}>
            {godparents.slice(0, MAX_GODPARENTS).join(', ')}
            {godparents.length > MAX_GODPARENTS &&
              `, and ${godparents.length - MAX_GODPARENTS} more`}
          </p>
          <div className={styles.actions}>
            <button className={styles.link} onClick={() => download(recordRef)}>
              Download Standard
            </button>
            <button className={styles.link} onClick={openExtendedDownload}>
              Download Extended
            </button>
          </div>
          <ConfirmModal
            isOpen={isPurposeOpen}
            confirmLabel="Download"
            isConfirmDisabled={!purpose.trim()}
            onClose={() => setIsPurposeOpen(false)}
            onConfirm={() => download(recordExtRef)}>
            <div className={styles.purposeModal}>
              <p>Enter purpose:</p>
              <input
                type="text"
                placeholder="e.g. Travel"
                onChange={e => setPurpose(e.target.value)}
                value={purpose}
              />
            </div>
          </ConfirmModal>
          {officiant && (
            <div className={styles.hidden}>
              <Certificate
                member={member}
                minister={minister}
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
                minister={minister}
                record={record}
                type={type}
                officiant={officiant}
                ref={recordExtRef}
                purpose={purpose}
              />
            </div>
          )}
        </div>
      ) : (
        <div>
          <p className={styles.id}>Record ID: None</p>
          <p>No record found.</p>
          <div className={styles.actions}>
            <Link
              className={styles.link}
              href={`/create/${type.toLowerCase()}/${member.member_id}`}>
              Add {type}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
};
