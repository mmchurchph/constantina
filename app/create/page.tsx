'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

import type { Member } from '@mmchurchph/types';

import { Loading } from '@/components/Loading';
import { API_URLS } from '@/constants/api';
import { REGISTRY_NUMBER_PATTERN } from '@/constants/registry';
import { useFetch } from '@/hooks';
import { withAdminCheck } from '@/lib/helpers';

import styles from './Create.module.scss';

const Create = () => {
  const router = useRouter();

  const { isLoading, fetchGet } = useFetch();
  const [registryNumber, setRegistryNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegistryNumberValid = REGISTRY_NUMBER_PATTERN.test(registryNumber);

  const updateRegistryNumber = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setRegistryNumber(e.target.value.replace(/[^\d-]/g, ''));
    },
    [],
  );

  const checkRegistry = useCallback(async () => {
    setIsSubmitting(true);

    const member = await fetchGet<Member>(
      `${API_URLS.MEMBERS}/${registryNumber}?by=registry`,
    );

    if (member) return router.push(`/members/${member.member_id}`);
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
    </div>
  );
};

export default withAdminCheck(Create);
