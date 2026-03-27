'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Loading } from '@/components/Loading';
import { Record } from '@/components/Record';

import { API_URLS } from '@/constants/api';
import { MemberStatus } from '@/enums/member';
import { RecordType } from '@/enums/records';

import { useFetch, useData } from '@/hooks';
import {
  formatDate,
  formatMemberName,
  formatOfficiantNameById,
  withAdminCheck,
} from '@/lib/helpers';

import { MemberDocument } from '@/types/member';
import { BaptismDocument, ConfirmationDocument } from '@/types/records';

import styles from './Member.module.scss';

const Member = () => {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const { isLoading, fetchGet } = useFetch();
  const { configs, member, officiants, updateStateMember } = useData();

  const [baptism, setBaptism] = useState<BaptismDocument | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationDocument | null>(
    null,
  );

  const [isMemberVerified, setIsMemberVerified] = useState<boolean>(false);

  useEffect(() => {
    if (isMemberVerified) return;

    setIsMemberVerified(true);

    const verifyMember = async () => {
      const memberData = await fetchGet<MemberDocument>(
        `${API_URLS.MEMBERS}/${id}`,
      );

      if (!memberData) return router.push('/');

      updateStateMember(memberData);

      const baptism = await fetchGet<BaptismDocument>(
        `${API_URLS.RECORDS}/baptism/${memberData.memberId}?by=memberId`,
      );

      setBaptism(baptism);

      const confirmation = await fetchGet<ConfirmationDocument>(
        `${API_URLS.RECORDS}/confirmation/${memberData.memberId}?by=memberId`,
      );

      setConfirmation(confirmation);
    };

    verifyMember();
  }, [fetchGet, id, isMemberVerified, member, router, updateStateMember]);

  if (!member || !isMemberVerified || isLoading) return <Loading />;

  const baptismOfficiant = baptism
    ? formatOfficiantNameById(officiants, baptism.officiantId)
    : null;

  const confirmationOfficiant = confirmation
    ? formatOfficiantNameById(officiants, confirmation.officiantId)
    : null;

  const churchMinisterConfig = configs.find(
    config => config.key === 'church_minister',
  );

  const churchMinister = formatOfficiantNameById(
    officiants,
    churchMinisterConfig?.value || '',
  );

  let memberStatus = MemberStatus.OK;

  if (!member.sex) memberStatus = MemberStatus.NS;
  if (!member.birthDate) memberStatus = MemberStatus.NB;
  if (!member.firstName || !member.lastName) memberStatus = MemberStatus.NN;

  return (
    <div className={styles.member}>
      <section className={styles.details}>
        <section>
          <h1>{formatMemberName(member)}</h1>
          <p className={styles.id}>Member ID: {member.memberId}</p>
          <p>Registry Number: {member.registryNumber}</p>
          <p>Member Status: {memberStatus}</p>
        </section>
        <section>
          <div className={styles.infoHeader}>
            <h2>Personal Information</h2>
            <Link
              className={styles.link}
              href={`/edit/member/${member.memberId}`}>
              Edit
            </Link>
          </div>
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
          minister={churchMinister}
          record={baptism}
          officiant={baptismOfficiant}
        />
        <Record
          type={RecordType.Confirmation}
          member={member}
          minister={churchMinister}
          record={confirmation}
          officiant={confirmationOfficiant}
        />
      </section>
    </div>
  );
};

export default withAdminCheck(Member);
