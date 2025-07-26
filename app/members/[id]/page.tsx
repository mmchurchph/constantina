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
  const { admin, member, registryNumber, updateStateMember } = useData();

  const [records, setRecords] = useState<
    Record<string, BaptismDocument | ConfirmationDocument | null>
  >({
    baptism: null,
    confirmation: null,
  });

  const [isMemberVerified, setIsMemberVerified] = useState<boolean>(false);

  useEffect(() => {
    if (isMemberVerified) return;
    setIsMemberVerified(true);

    const verifyMember = async () => {
      if (!registryNumber) return;

      const memberData =
        member ??
        (await fetchGet(API_URLS.MEMBERS, registryNumber, 'by=registry'));

      updateStateMember(memberData);

      if (!memberData) return;

      const baptism = await fetchGet(
        `${API_URLS.RECORDS}/baptism`,
        memberData.memberId
      );

      const confirmation = await fetchGet(
        `${API_URLS.RECORDS}/confirmation`,
        memberData.memberId
      );

      setRecords(prev => ({
        ...prev,
        baptism,
        confirmation,
      }));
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

  return (
    <div className={styles.member}>
      <p>Member ID: {member.memberId}</p>
      <h1>
        {member.lastName}, {member.firstName} {member.middleName}{' '}
        {member.suffix}
      </h1>
      <h2>Information</h2>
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
      <h2>Records</h2>
      <section>
        {records.baptism && <div>Baptism ID: {records.baptism.recordId}</div>}
        {!records.baptism && (
          <Link className={styles.link} href="/create/baptism">
            Add Baptism
          </Link>
        )}
        {records.confirmation && (
          <div>Confirmation ID: {records.confirmation.recordId}</div>
        )}
        {!records.confirmation && (
          <Link className={styles.link} href="/create/confirmation">
            Add Confirmation
          </Link>
        )}
      </section>
    </div>
  );
};

export default Member;
