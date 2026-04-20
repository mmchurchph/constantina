'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import type { Member } from '@mmchurchph/types';

import { Loading } from '@/components/Loading';
import { Record } from '@/components/Record';

import { API_URLS } from '@/constants/api';
import { MemberStatus } from '@/enums/member';
import { RecordType } from '@/enums/records';

import { useFetch, useData } from '@/hooks';
import { BaptismDocument, ConfirmationDocument } from '@/types/records';

import {
  formatDate,
  formatMemberName,
  formatOfficiantNameById,
  withAdminCheck,
} from '@/lib/helpers';

import styles from './Member.module.scss';

const Member = () => {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const { isLoading, fetchGet } = useFetch();
  const { configs, officiants } = useData();

  const [member, setMember] = useState<Member | null>(null);
  const [baptism, setBaptism] = useState<BaptismDocument | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationDocument | null>(
    null,
  );

  const [isMemberVerified, setIsMemberVerified] = useState<boolean>(false);

  useEffect(() => {
    if (isMemberVerified) return;

    setIsMemberVerified(true);

    const verifyMember = async () => {
      const memberData = await fetchGet<Member>(`${API_URLS.MEMBERS}/${id}`);

      if (!memberData) return router.push('/');

      setMember(memberData);

      const baptism = await fetchGet<BaptismDocument>(
        `${API_URLS.RECORDS}/baptism/${memberData.member_id}?by=member_id`,
      );

      setBaptism(baptism);

      const confirmation = await fetchGet<ConfirmationDocument>(
        `${API_URLS.RECORDS}/confirmation/${memberData.member_id}?by=member_id`,
      );

      setConfirmation(confirmation);
    };

    verifyMember();
  }, [fetchGet, id, isMemberVerified, router]);

  if (!member || !isMemberVerified || isLoading) return <Loading />;

  const baptismOfficiant = baptism
    ? formatOfficiantNameById(officiants, baptism.officiant_id)
    : null;

  const confirmationOfficiant = confirmation
    ? formatOfficiantNameById(officiants, confirmation.officiant_id)
    : null;

  const churchMinisterConfig = configs.find(
    config => config.key === 'church_minister',
  );

  const churchMinister = formatOfficiantNameById(
    officiants,
    churchMinisterConfig?.value || '',
  );

  return (
    <div className={styles.member}>
      <section className={styles.details}>
        <section>
          <h1>{formatMemberName(member)}</h1>
          <p className={styles.id}>Member ID: {member.member_id}</p>
          <p>
            Registry Number:{' '}
            {member.registry_number?.startsWith('null_')
              ? 'NONE ⚠️'
              : member.registry_number}
          </p>
          <p>
            Member Status:{' '}
            <span
              className={
                member.status !== MemberStatus.OK &&
                member.status !== MemberStatus.DC
                  ? styles.statusWarning
                  : undefined
              }>
              {member.status}
            </span>
          </p>
        </section>
        <section>
          <div className={styles.infoHeader}>
            <h2>Personal Information</h2>
            <Link
              className={styles.link}
              href={`/edit/member/${member.member_id}`}>
              Edit
            </Link>
          </div>
          <div className={styles.info}>
            <div>
              <p>Sex: {member.sex}</p>
              <p>Birthday: {formatDate(member.birth_date)}</p>
              {member.birth_place && <p>Birth Place: {member.birth_place}</p>}
            </div>
            <div>
              {member.parents?.[0] && <p>Parent: {member.parents[0]}</p>}
              {member.parents?.[1] && <p>Parent: {member.parents[1]}</p>}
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
