'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

import { Member, REGISTRY_NUMBER_PATTERN } from '@mmchurchph/core';

import { Loading } from '@/components/Loading';
import { ConfirmModal } from '@/components/Modal';
import { API_URLS } from '@/constants/api';
import { useFetch } from '@/hooks';
import { withAdminCheck } from '@/lib/helpers';

import styles from './Create.module.scss';

/**
 * Asks for a registry number, then opens its member if it's taken or starts a
 * new member with it if it's free.
 */
const Create = () => {
  const router = useRouter();

  const { isLoading, fetchGet } = useFetch();
  const [registryNumber, setRegistryNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isRegistryNumberValid = REGISTRY_NUMBER_PATTERN.test(registryNumber);

  const updateRegistryNumber = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setRegistryNumber(e.target.value.replace(/[^\d-]/g, ''));
    },
    [],
  );

  const checkRegistry = useCallback(async () => {
    setIsSubmitting(true);

    const result = await fetchGet<Member | null>(
      `${API_URLS.MEMBERS}/${encodeURIComponent(registryNumber)}?by=registry`,
    );

    if (!result.ok) {
      setErrorMessage(`Failed to check the registry number. ${result.error}`);
      setIsSubmitting(false);
      return;
    }

    // A taken number opens its member; a free one starts a new member
    if (result.data) return router.push(`/members/${result.data.member_id}`);
    router.push(`/create/member/${registryNumber}`);
  }, [fetchGet, registryNumber, router]);

  if (isLoading || isSubmitting) return <Loading />;

  return (
    <div className={styles.create}>
      <h1>Registry Number</h1>
      <p>Enter the registry number for the member.</p>
      <input
        type="text"
        placeholder="YYYY-XXXXX"
        autoFocus
        value={registryNumber}
        onChange={updateRegistryNumber}
      />
      <div className={styles.actions}>
        <Link href="/">Cancel</Link>
        <button
          onClick={checkRegistry}
          disabled={!isRegistryNumberValid || isLoading || isSubmitting}>
          Submit
        </button>
      </div>
      <ConfirmModal
        isOpen={!!errorMessage}
        isError
        onClose={() => setErrorMessage(null)}>
        <p>{errorMessage}</p>
      </ConfirmModal>
    </div>
  );
};

export default withAdminCheck(Create);
