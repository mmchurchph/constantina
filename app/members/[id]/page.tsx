'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Record } from '@/components/Record';
import { API_URLS } from '@/constants/api';
import { MemberStatus } from '@/enums/member';
import { RecordType } from '@/enums/records';
import { useFetch, useData } from '@/hooks';
import { formatDate, withAdminCheck } from '@/lib/helpers';
import { MemberDocument } from '@/types/member';
import { BaptismDocument, ConfirmationDocument } from '@/types/records';

import styles from './Member.module.scss';

const Member = () => {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const { isLoading, fetchGet } = useFetch();
  const { member, officiants, updateStateMember } = useData();

  const [baptism, setBaptism] = useState<BaptismDocument | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationDocument | null>(
    null
  );

  const [isMemberVerified, setIsMemberVerified] = useState<boolean>(false);

  useEffect(() => {
    if (isMemberVerified) return;

    setIsMemberVerified(true);

    const verifyMember = async () => {
      const memberData = await fetchGet<MemberDocument>(
        `${API_URLS.MEMBERS}/${id}`
      );

      updateStateMember(memberData);

      if (!memberData) return router.push('/');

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
  }, [fetchGet, id, isMemberVerified, member, router, updateStateMember]);

  if (!member || !isMemberVerified || isLoading) return <div>Loading...</div>;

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

export default withAdminCheck(Member);
