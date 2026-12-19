import Link from 'next/link';

import { useRef, useState } from 'react';
import type { RefObject } from 'react';

import { formatDate, formatPersonName } from '@mmchurchph/core';

import { Certificate } from '@/components/Certificate';
import { EditIcon } from '@/components/Icons';
import { ConfirmModal } from '@/components/Modal';
import { RecordProps } from '@/types/records';

import styles from './Record.module.scss';

const MAX_GODPARENTS = 4;

/**
 * One record section on a member's page: the record's details with ⚠️ for
 * data gaps, an edit link, and certificate downloads. Downloads are blocked
 * while the birthday, record date or officiant is missing.
 */
export const Record = ({
  isPendingDelete = false,
  isReadOnly = false,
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

  const missingFields = [
    !formatDate(member.birth_date) && 'birthday',
    !formatDate(record?.record_date) && 'record date',
    !officiant && 'officiant',
  ].filter((field): field is string => !!field);

  const isDownloadBlocked = missingFields.length > 0;

  const isBookInfoMissing =
    record?.record_book == null ||
    record?.record_book_page == null ||
    record?.record_book_line == null;

  const download = async (printRef: RefObject<HTMLDivElement | null>) => {
    if (isDownloadBlocked || !printRef.current) return;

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
        <div className={styles.title}>
          <h3>{type.toUpperCase()}</h3>
          {isPendingDelete && (
            <span className={styles.pendingDelete}>Pending Delete</span>
          )}
        </div>
        {record && !isReadOnly && (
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
          <p>
            {officiant && <>Officiant: {formatPersonName(officiant)} • </>}
            Date:{' '}
            {formatDate(record.record_date) ?? (
              <span className={styles.warningText}>INVALID ⚠️</span>
            )}
          </p>
          <div className={styles.bookInfo}>
            <span className={styles.chip}>
              Book {record.record_book ?? 'n/a'}
            </span>
            <span className={styles.chip}>
              Page {record.record_book_page ?? 'n/a'}
            </span>
            <span className={styles.chip}>
              Line {record.record_book_line ?? 'n/a'}
            </span>
            {isBookInfoMissing && (
              <span
                className={styles.warningText}
                role="img"
                aria-label="Missing record book details"
                title="Missing record book details">
                ⚠️
              </span>
            )}
          </div>
          <p className={styles.godparents}>Godparents:</p>
          <p className={styles.godparentList}>
            {godparents.slice(0, MAX_GODPARENTS).join(', ')}
            {godparents.length > MAX_GODPARENTS &&
              `, and ${godparents.length - MAX_GODPARENTS} more`}
          </p>
          <div className={styles.actions}>
            <button
              className={styles.link}
              disabled={isDownloadBlocked}
              onClick={() => download(recordRef)}>
              Download Standard
            </button>
            <button
              className={styles.link}
              disabled={isDownloadBlocked}
              onClick={openExtendedDownload}>
              Download Extended
            </button>
          </div>
          {isDownloadBlocked && (
            <p className={styles.downloadBlocked}>
              Can&apos;t download certificate — missing or invalid:{' '}
              {missingFields.join(', ')}
            </p>
          )}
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
          {!isReadOnly && (
            <div className={styles.actions}>
              <Link
                className={`button ${styles.link}`}
                href={`/create/${type.toLowerCase()}/${member.member_id}`}>
                Add {type}
              </Link>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
