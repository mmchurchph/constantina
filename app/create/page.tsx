'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

import { MemberDocument } from '@mmchurchph/models';

import { Loading } from '@/components/Loading';
import { API_URLS } from '@/constants/api';
import { withAdminCheck } from '@/lib/helpers';
import { useFetch } from '@/hooks';

import styles from './Create.module.scss';

const Create = () => {
  const router = useRouter();

  const { isLoading, fetchGet } = useFetch();
  const [registryNumber, setRegistryNumber] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateRegistryNumber = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.validity.valid) setRegistryNumber(e.target.value);
      else setRegistryNumber(null);
    },
    [],
  );

  const checkRegistry = useCallback(async () => {
    setIsSubmitting(true);

    const member = await fetchGet<MemberDocument>(
      `${API_URLS.MEMBERS}/${registryNumber}?by=registry`,
    );

    if (member) return router.push(`/members/${member.member_id}`);
    router.push(`/create/member/${registryNumber}`);
  }, [fetchGet, registryNumber, router]);

  if (isLoading || isSubmitting) return <Loading />;

  return (
    <div className={styles.create}>
      <h1>Enter Registry Number:</h1>
      <p>Please make sure you use the proper format: XXXX-XXXXX</p>
      <input
        type="text"
        onChange={updateRegistryNumber}
        pattern="\d{4}-\d{5}"
      />
      <button
        onClick={checkRegistry}
        disabled={
          !registryNumber || registryNumber === '' || isLoading || isSubmitting
        }>
        Submit
      </button>
    </div>
  );
};

export default withAdminCheck(Create);
