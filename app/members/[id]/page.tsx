'use client';

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { RefObject, useEffect, useRef, useState } from 'react';
import html2pdf from 'html2pdf.js';

import { Certificate } from '@/components/Certificate';
import { API_URLS } from '@/constants/api';
import { useFetch, useData } from '@/hooks';
import { MemberDocument } from '@/types/member';
import { BaptismDocument, ConfirmationDocument } from '@/types/records';

import styles from './Member.module.scss';
import { RecordType } from '@/enums/records';

const Member = () => {
  const { isLoading, fetchGet } = useFetch();
  const { admin, member, officiants, registryNumber, updateStateMember } =
    useData();

  const [baptism, setBaptism] = useState<BaptismDocument | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationDocument | null>(
    null
  );

  const [isMemberVerified, setIsMemberVerified] = useState<boolean>(false);

  const baptismRef = useRef<HTMLDivElement>(null);
  const baptismExtRef = useRef<HTMLDivElement>(null);

  const download = async (printRef: RefObject<HTMLDivElement | null>) => {
    if (!admin) return;
    if (!printRef.current) return;

    html2pdf()
      .set({
        filename: 'print.pdf',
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

  useEffect(() => {
    if (isMemberVerified) return;
    setIsMemberVerified(true);

    const verifyMember = async () => {
      if (!registryNumber) return;

      const memberData = await fetchGet<MemberDocument>(
        `${API_URLS.MEMBERS}/${registryNumber}?by=registry`
      );

      updateStateMember(memberData);

      if (!memberData) return;

      const baptism = await fetchGet<BaptismDocument>(
        `${API_URLS.RECORDS}/baptism/${memberData.memberId}`
      );

      setBaptism(baptism);

      const confirmation = await fetchGet<ConfirmationDocument>(
        `${API_URLS.RECORDS}/confirmation/${memberData.memberId}`
      );

      setConfirmation(confirmation);
    };

    verifyMember();
  }, [
    admin,
    fetchGet,
    isMemberVerified,
    member,
    registryNumber,
    updateStateMember,
  ]);

  if (!admin) return redirect('/');
  if (!registryNumber) return redirect('/members');

  if (!isMemberVerified || isLoading) return <div>Loading...</div>;
  if (!member) return redirect('/members');

  const birthDate = new Date(member.birthDate);
  const birthday = {
    month: birthDate.getMonth() + 1,
    day: birthDate.getDate(),
    year: birthDate.getFullYear(),
  };

  let baptismDate = null;
  let baptismOfficiant = null;
  let baptismOfficiantName = '';

  if (baptism) {
    baptismOfficiant = officiants.find(
      officiant => officiant.officiantId === baptism.officiantId
    );

    if (baptismOfficiant) {
      baptismOfficiantName = `${baptismOfficiant.lastName}, ${baptismOfficiant.firstName} ${baptismOfficiant.middleName}`;
    }

    const recordDate = new Date(baptism.recordDate);

    baptismDate = {
      month: recordDate.getMonth() + 1,
      day: recordDate.getDate(),
      year: recordDate.getFullYear(),
    };
  }

  let confirmationDate = null;
  let confirmationOfficiant = null;

  if (confirmation) {
    const officiant = officiants.find(
      officiant => officiant.officiantId === confirmation.officiantId
    );

    if (officiant) {
      confirmationOfficiant = `${officiant.lastName}, ${officiant.firstName} ${officiant.middleName}`;
    }

    const recordDate = new Date(confirmation.recordDate);

    confirmationDate = {
      month: recordDate.getMonth() + 1,
      day: recordDate.getDate(),
      year: recordDate.getFullYear(),
    };
  }

  return (
    <div className={styles.member}>
      <section className={styles.details}>
        <section>
          <h1>
            {member.lastName}, {member.firstName} {member.middleName}{' '}
            {member.suffix}
          </h1>
          <p className={styles.id}>Member ID: {member.memberId}</p>
          <p>Registry Number: {member.registryNumber}</p>
          <p>Member Status: {member.status}</p>
        </section>
        <section>
          <h2>Personal Information</h2>
          <div className={styles.info}>
            <div>
              <p>Sex: {member.sex}</p>
              <p>
                Birthday: {birthday.month}-{birthday.day}-{birthday.year}
              </p>
              {member.birthPlace && <p>Birth Place: {member.birthPlace}</p>}
            </div>
            <div>
              {member.parent1 && <p>Parent: {member.parent1}</p>}
              {member.parent2 && <p>Parent: {member.parent2}</p>}
            </div>
          </div>
        </section>
      </section>
      <h2>Official Records</h2>
      <section className={styles.sections}>
        <section>
          <h3>BAPTISM</h3>
          {baptism && (
            <div>
              <p className={styles.id}>Record ID: {baptism.recordId}</p>
              {baptismOfficiant && <p>Officiant: {baptismOfficiantName}</p>}
              {baptismDate && (
                <p>
                  Record Date: {baptismDate.month}-{baptismDate.day}-
                  {baptismDate.year}
                </p>
              )}
              <p>
                Record Book {baptism.recordBook ?? 'n/a'} • Book Page{' '}
                {baptism.recordBookPage ?? 'n/a'} • Page Line{' '}
                {baptism.recordBookLine ?? 'n/a'}
              </p>
              <p className={styles.godparents}>Godparents:</p>
              <p>{baptism.godparents.filter(Boolean).join(', ')}</p>
              <div className={styles.actions}>
                <button
                  className={styles.link}
                  onClick={() => download(baptismRef)}>
                  Standard Certificate PDF
                </button>
                <button
                  className={styles.link}
                  onClick={() => download(baptismExtRef)}>
                  Extended Certificate PDF
                </button>
              </div>
              <Link className={styles.link} href="/edit/baptism">
                Edit Baptism
              </Link>
              {baptismOfficiant && (
                <div className={styles.hidden}>
                  <Certificate
                    member={member}
                    record={baptism}
                    type={RecordType.Baptism}
                    officiant={baptismOfficiant}
                    ref={baptismRef}
                  />
                </div>
              )}
            </div>
          )}
          {!baptism && (
            <div>
              <p className={styles.id}>Record ID: None</p>
              <p>No record found.</p>
              <div className={styles.actions}>
                <Link className={styles.link} href="/create/baptism">
                  Add Baptism
                </Link>
              </div>
            </div>
          )}
        </section>
        <section>
          <h3>CONFIRMATION</h3>
          {confirmation && (
            <div>
              <p className={styles.id}>Record ID: {confirmation.recordId}</p>
              {confirmationOfficiant && (
                <p>Officiant: {confirmationOfficiant}</p>
              )}
              {confirmationDate && (
                <p>
                  Record Date: {confirmationDate.month}-{confirmationDate.day}-
                  {confirmationDate.year}
                </p>
              )}
              <p>
                Record Book {confirmation.recordBook ?? 'n/a'} • Book Page{' '}
                {confirmation.recordBookPage ?? 'n/a'} • Page Line{' '}
                {confirmation.recordBookLine ?? 'n/a'}
              </p>
              <p className={styles.godparents}>Godparents:</p>
              <p>{confirmation.godparents.filter(Boolean).join(', ')}</p>
              <div className={styles.actions}>
                <Link className={styles.link} href="/edit/baptism">
                  Download PDF
                </Link>
                <Link className={styles.link} href="/edit/baptism">
                  Edit Confirmation
                </Link>
              </div>
            </div>
          )}
          {!confirmation && (
            <div>
              <p className={styles.id}>Record ID: None</p>
              <p>No record found.</p>
              <div className={styles.actions}>
                <Link className={styles.link} href="/create/confirmation">
                  Add Confirmation
                </Link>
              </div>
            </div>
          )}
        </section>
      </section>
    </div>
  );
};

export default Member;
