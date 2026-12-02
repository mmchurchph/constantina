'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  ApprovalRequest,
  ApprovalRequestAction,
  Baptism,
  Confirmation,
  formatDate,
  formatPersonName,
  Member,
  MemberRecordType,
  MemberStatus,
  REGISTRY_NUMBER_PATTERN,
} from '@mmchurchph/core';

import { ApprovalRequestButton } from '@/components/ApprovalRequestButton';
import { EditIcon } from '@/components/Icons';
import { Loading } from '@/components/Loading';
import { ConfirmModal } from '@/components/Modal';
import { Record } from '@/components/Record';
import { API_URLS } from '@/constants/api';
import { useFetch, useData } from '@/hooks';

import { formatOfficiantNameById, withAdminCheck } from '@/lib/helpers';

import styles from './Member.module.scss';

/**
 * Shows a member with their baptism and confirmation records and
 * certificates. Lets an admin add a missing registry number, and request a
 * restore for a deleted member, whose page is otherwise read-only.
 */
const MemberPage = () => {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const { isLoading, fetchGet, fetchPatch } = useFetch();
  const { officiants } = useData();

  const [member, setMember] = useState<Member | null>(null);
  const [baptism, setBaptism] = useState<Baptism | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [isMemberPendingDelete, setIsMemberPendingDelete] = useState(false);
  const [isMemberPendingRestore, setIsMemberPendingRestore] = useState(false);
  const [isBaptismPendingDelete, setIsBaptismPendingDelete] = useState(false);
  const [isConfirmationPendingDelete, setIsConfirmationPendingDelete] =
    useState(false);
  const [isRegistryOpen, setIsRegistryOpen] = useState(false);
  const [registryNumber, setRegistryNumber] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isMemberVerified = useRef<boolean>(false);
  const registryInputRef = useRef<HTMLInputElement>(null);

  const isDeleted = !!member?.deleted_at;

  const isRegistryNumberMissing = !!member && !member.registry_number;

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
    if (!member) return;

    const lookup = await fetchGet<Member | null>(
      `${API_URLS.MEMBERS}/${encodeURIComponent(registryNumber)}?by=registry`,
    );

    if (!lookup.ok) {
      return setErrorMessage(
        `Failed to check the registry number. ${lookup.error}`,
      );
    }

    const existingMember = lookup.data;

    if (existingMember?.deleted_at) {
      return setErrorMessage(
        `Registry number ${registryNumber} is assigned to a deleted member.`,
      );
    }

    if (existingMember) {
      return setErrorMessage(
        `Registry number ${registryNumber} is already assigned to another member.`,
      );
    }

    const result = await fetchPatch<Member>(
      `${API_URLS.MEMBERS}/${member.member_id}`,
      { registry_number: registryNumber },
    );

    if (!result.ok) {
      return setErrorMessage(
        `Failed to update registry number. ${result.error}`,
      );
    }

    setMember(result.data);
  }, [
    fetchGet,
    fetchPatch,
    member,
    registryNumber,
    setErrorMessage,
    setMember,
  ]);

  // Runs after the dialog's showModal, so focus lands on the input
  useEffect(() => {
    if (isRegistryOpen) registryInputRef.current?.focus();
  }, [isRegistryOpen]);

  useEffect(() => {
    if (isMemberVerified.current) return;

    isMemberVerified.current = true;

    const getIsPendingDelete = async (
      targetId: string,
      action: ApprovalRequestAction,
    ) => {
      const params = new URLSearchParams({ target_id: targetId, action });
      const result = await fetchGet<ApprovalRequest | null>(
        `${API_URLS.APPROVAL_REQUESTS}?${params}`,
      );

      return result.ok && !!result.data;
    };

    // A member without a record of a type (or a failed load) shows none
    const getRecord = async <T,>(type: string, memberId: string) => {
      const result = await fetchGet<T | null>(
        `${API_URLS.RECORDS}/${type}/${memberId}?by=member_id`,
      );

      return result.ok ? result.data : null;
    };

    const verifyMember = async () => {
      const memberResult = await fetchGet<Member>(`${API_URLS.MEMBERS}/${id}`);

      if (!memberResult.ok) return router.push('/');

      const memberData = memberResult.data;

      setMember(memberData);
      setIsMemberPendingDelete(
        await getIsPendingDelete(
          memberData.member_id,
          ApprovalRequestAction.MemberDelete,
        ),
      );

      const baptism = await getRecord<Baptism>('baptism', memberData.member_id);

      setBaptism(baptism);

      if (baptism) {
        setIsBaptismPendingDelete(
          await getIsPendingDelete(
            baptism.record_id,
            ApprovalRequestAction.RecordDelete,
          ),
        );
      }

      const confirmation = await getRecord<Confirmation>(
        'confirmation',
        memberData.member_id,
      );

      setConfirmation(confirmation);

      if (confirmation) {
        setIsConfirmationPendingDelete(
          await getIsPendingDelete(
            confirmation.record_id,
            ApprovalRequestAction.RecordDelete,
          ),
        );
      }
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

  const churchMinister = formatPersonName(
    officiants.find(officiant => officiant.is_church_minister),
  );

  return (
    <div className={styles.member}>
      <div className={styles.header}>
        <h1>{formatPersonName(member)}</h1>
        {isMemberPendingDelete && (
          <span className={styles.pendingRequest}>Pending Delete</span>
        )}
        {isMemberPendingRestore && (
          <span className={styles.pendingRequest}>Pending Restore</span>
        )}
        {isDeleted && (
          <ApprovalRequestButton
            action={ApprovalRequestAction.MemberRestore}
            isInline
            name={formatPersonName(member)}
            onError={setErrorMessage}
            onPendingChange={setIsMemberPendingRestore}
            targetId={member.member_id}
          />
        )}
        {!isDeleted && (
          <Link
            className="iconButton"
            href={`/edit/member/${member.member_id}`}
            aria-label="Edit"
            title="Edit">
            <EditIcon />
          </Link>
        )}
      </div>
      {isDeleted && (
        <p className={styles.deletedNotice}>
          This member record has been deleted.
        </p>
      )}
      <p className={styles.id}>Member ID: {member.member_id}</p>
      <section className={styles.details}>
        <section>
          <div className={styles.registry}>
            <p>
              Registry Number:{' '}
              {isRegistryNumberMissing ? (
                <span className={styles.warningText}>NONE ⚠️</span>
              ) : (
                member.registry_number
              )}
            </p>
            {!isDeleted && (
              <button
                className="iconButton"
                onClick={openRegistryEdit}
                aria-label="Edit"
                title="Edit">
                <EditIcon />
              </button>
            )}
          </div>
          <p className={styles.memberStatus}>
            Member Status:{' '}
            <span
              className={`${styles.status} ${
                member.status === MemberStatus.Active
                  ? styles.statusActive
                  : styles.statusInactive
              }`}>
              {member.status.toUpperCase()}
            </span>
          </p>
        </section>
        <section>
          <div className={styles.info}>
            <div>
              <p>Sex: {member.sex}</p>
              <p>
                Birthday:{' '}
                {formatDate(member.birth_date) ?? (
                  <span className={styles.warningText}>INVALID ⚠️</span>
                )}
              </p>
              <p>Birth Place: {member.birth_place || 'None'}</p>
            </div>
            <div>
              <p>Parent: {member.parents?.[0] || 'None'}</p>
              <p>Parent: {member.parents?.[1] || 'None'}</p>
            </div>
          </div>
        </section>
      </section>
      <h2>Official Records</h2>
      <section className={styles.sections}>
        <Record
          isPendingDelete={isBaptismPendingDelete}
          isReadOnly={isDeleted}
          type={MemberRecordType.Baptism}
          member={member}
          minister={churchMinister}
          record={baptism}
          officiant={baptismOfficiant}
        />
        <Record
          isPendingDelete={isConfirmationPendingDelete}
          isReadOnly={isDeleted}
          type={MemberRecordType.Confirmation}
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
            ref={registryInputRef}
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

export default withAdminCheck(MemberPage);
