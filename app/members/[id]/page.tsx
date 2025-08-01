'use client';

import { redirect } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Record } from '@/components/Record';
import { API_URLS } from '@/constants/api';
import { RecordType } from '@/enums/records';
import { useFetch, useData } from '@/hooks';
import { formatDate } from '@/lib/helpers';
import { MemberDocument } from '@/types/member';
import { BaptismDocument, ConfirmationDocument } from '@/types/records';

import styles from './Member.module.scss';
import { MemberStatus } from '@/enums/member';

const Member = () => {
  const { isLoading, fetchGet } = useFetch();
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

  const baptismOfficiant = baptism
    ? officiants.find(
        officiant => officiant.officiantId === baptism.officiantId
      ) ?? null
    : null;

  const confirmationOfficiant = confirmation
    ? officiants.find(
        officiant => officiant.officiantId === confirmation.officiantId
      ) ?? null
    : null;

  let memberStatus = MemberStatus.OK;

  if (!member.sex) memberStatus = MemberStatus.NS;
  if (!member.birthDate) memberStatus = MemberStatus.NB;
  if (!member.firstName || !member.lastName) memberStatus = MemberStatus.NN;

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
          <p>Member Status: {memberStatus}</p>
        </section>
        <section>
          <h2>Personal Information</h2>
          <div className={styles.info}>
            <div>
              <p>Sex: {member.sex}</p>
              <p>Birthday: {formatDate(member.birthDate)}</p>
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
        <Record
          type={RecordType.Baptism}
          member={member}
          record={baptism}
          officiant={baptismOfficiant}
        />
        <Record
          type={RecordType.Confirmation}
          member={member}
          record={confirmation}
          officiant={confirmationOfficiant}
        />
      </section>
    </div>
  );
};

export default Member;
