'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { Member } from '@mmchurchph/types';

import { EditIcon } from '@/components/Icons';
import { Loading } from '@/components/Loading';
import { ConfirmModal } from '@/components/Modal';
import { Record } from '@/components/Record';
import { API_URLS } from '@/constants/api';
import { REGISTRY_NUMBER_PATTERN } from '@/constants/registry';
import { MemberStatus } from '@/enums/member';
import { RecordType } from '@/enums/records';
import { useFetch, useData } from '@/hooks';

import {
  formatDate,
  formatMemberName,
  formatOfficiantNameById,
  withAdminCheck,
} from '@/lib/helpers';

import { BaptismDocument, ConfirmationDocument } from '@/types/records';

import styles from './Member.module.scss';

const Member = () => {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const { isLoading, fetchGet, fetchPatch } = useFetch();
  const { admin, configs, officiants } = useData();

  const [member, setMember] = useState<Member | null>(null);
  const [baptism, setBaptism] = useState<BaptismDocument | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationDocument | null>(
    null,
  );
  const [isRegistryOpen, setIsRegistryOpen] = useState(false);
  const [registryNumber, setRegistryNumber] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isMemberVerified = useRef<boolean>(false);

  const isRegistryNumberMissing =
    !!member?.registry_number?.startsWith('null_');

  const isRegistryNumberValid =
    REGISTRY_NUMBER_PATTERN.test(registryNumber) &&
    registryNumber !== member?.registry_number;

  const openRegistryEdit = useCallback(() => {
    setRegistryNumber(
      isRegistryNumberMissing ? '' : (member?.registry_number ?? ''),
    );
    setIsRegistryOpen(true);
  }, [isRegistryNumberMissing, member, setIsRegistryOpen, setRegistryNumber]);

  const saveRegistryNumber = useCallback(async () => {
    if (!admin) return setErrorMessage('Admin access is required.');
    if (!member) return;

    const existingMember = await fetchGet<Member>(
      `${API_URLS.MEMBERS}/${encodeURIComponent(registryNumber)}?by=registry`,
    );

    if (existingMember) {
      return setErrorMessage(
        `Registry number ${registryNumber} is already assigned to another member.`,
      );
    }

    const updatedMember = await fetchPatch<Member>(
      `${API_URLS.MEMBERS}/${member.member_id}`,
      { admin, payload: { registry_number: registryNumber } },
    );

    if (!updatedMember) {
      return setErrorMessage(
        'Failed to update registry number. Please try again later.',
      );
    }

    setMember(updatedMember);
  }, [
    admin,
    fetchGet,
    fetchPatch,
    member,
    registryNumber,
    setErrorMessage,
    setMember,
  ]);

  useEffect(() => {
    if (isMemberVerified.current) return;

    isMemberVerified.current = true;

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
  }, [fetchGet, id, router]);

  if (!member || isLoading) return <Loading />;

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
          <div className={styles.registry}>
            <p>
              Registry Number:{' '}
              {isRegistryNumberMissing ? 'NONE ⚠️' : member.registry_number}
            </p>
            <button
              className="iconButton"
              onClick={openRegistryEdit}
              aria-label="Edit"
              title="Edit">
              <EditIcon />
            </button>
          </div>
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
              className="iconButton"
              href={`/edit/member/${member.member_id}`}
              aria-label="Edit"
              title="Edit">
              <EditIcon />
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
      <ConfirmModal
        isOpen={isRegistryOpen}
        isConfirmDisabled={!isRegistryNumberValid}
        onClose={() => setIsRegistryOpen(false)}
        onConfirm={saveRegistryNumber}>
        <div className={styles.registryModal}>
          <p>Enter registry number:</p>
          <input
            type="text"
            placeholder="YYYY-XXXXX"
            value={registryNumber}
            onChange={e =>
              setRegistryNumber(e.target.value.replace(/[^\d-]/g, ''))
            }
          />
          <p className={styles.hint}>
            Format: YYYY-XXXXX (where X may vary in length)
          </p>
        </div>
      </ConfirmModal>
      <ConfirmModal
        isOpen={!!errorMessage}
        isError
        onClose={() => setErrorMessage(null)}>
        <p>{errorMessage}</p>
      </ConfirmModal>
    </div>
  );
};

export default withAdminCheck(Member);
