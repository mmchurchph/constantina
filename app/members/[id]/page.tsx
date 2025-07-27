'use client';

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { useEffect, useState } from 'react';

import { API_URLS } from '@/constants/api';
import { useApi, useData } from '@/hooks';
import { BaptismDocument, ConfirmationDocument } from '@/types/records';

import styles from './Member.module.scss';

const Member = () => {
  const { isLoading, fetchGet } = useApi();
  const { admin, member, officiants, registryNumber, updateStateMember } =
    useData();

  const [baptism, setBaptism] = useState<BaptismDocument | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationDocument | null>(
    null
  );

  const [isMemberVerified, setIsMemberVerified] = useState<boolean>(false);

  useEffect(() => {
    if (isMemberVerified) return;
    setIsMemberVerified(true);

    const verifyMember = async () => {
      if (!registryNumber) return;

      const memberData = await fetchGet(
        API_URLS.MEMBERS,
        registryNumber,
        'by=registry'
      );

      updateStateMember(memberData);

      if (!memberData) return;

      const baptism = await fetchGet(
        `${API_URLS.RECORDS}/baptism`,
        memberData.memberId
      );

      setBaptism(baptism);

      const confirmation = await fetchGet(
        `${API_URLS.RECORDS}/confirmation`,
        memberData.memberId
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

  if (baptism) {
    const officiant = officiants.find(
      officiant => officiant.officiantId === baptism.officiantId
    );

    if (officiant) {
      baptismOfficiant = `${officiant.lastName}, ${officiant.firstName} ${officiant.middleName}`;
    }

    const recordDate = new Date(baptism.recordDate);

    baptismDate = {
      month: recordDate.getMonth() + 1,
      day: recordDate.getDate(),
      year: recordDate.getFullYear(),
    };
  }

  return (
    <div className={styles.member}>
      <h1>
        {member.lastName}, {member.firstName} {member.middleName}{' '}
        {member.suffix}
      </h1>
      <p className={styles.id}>Member ID: {member.memberId}</p>
      <h2>Personal Information</h2>
      <section>
        <p>Registry Number: {member.registryNumber}</p>
        <p>Sex: {member.sex}</p>
        <p>
          Birthday: {birthday.month}-{birthday.day}-{birthday.year}
        </p>
        {member.birthPlace && <p>Birth Place: {member.birthPlace}</p>}
        {member.parent1 && <p>Parent: {member.parent1}</p>}
        {member.parent2 && <p>Parent: {member.parent2}</p>}
      </section>
      <h2>Official Records</h2>
      <section className={styles.sections}>
        <section>
          <h3>Baptism</h3>
          {baptism && (
            <div>
              <p className={styles.id}>Record ID: {baptism.recordId}</p>
              {baptismOfficiant && <p>Officiant: {baptismOfficiant}</p>}
              {baptismDate && (
                <p>
                  Record Date: {baptismDate.month}-{baptismDate.day}-
                  {baptismDate.year}
                </p>
              )}
              <p>
                Record Book {baptism.recordBook} • Book Page{' '}
                {baptism.recordBookPage} • Page Line {baptism.recordBookLine}
              </p>
              <p>Godparents: {baptism.godparents.filter(Boolean).join(', ')}</p>
              <div className={styles.actions}>
                <Link className={styles.link} href="/edit/baptism">
                  Download PDF
                </Link>
                <Link className={styles.link} href="/edit/baptism">
                  Edit Baptism
                </Link>
              </div>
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
          <h3>Confirmation</h3>
          {confirmation && (
            <div>
              <p className={styles.id}>Record ID: {confirmation.recordId}</p>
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
