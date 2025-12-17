'use client';

import { redirect } from 'next/navigation';
import { useCallback, useState } from 'react';

import { API_URLS } from '@/constants/api';
import { withAdminCheck } from '@/lib/helpers';
import { useFetch } from '@/hooks';
import { MemberDocument } from '@/types/member';

import styles from './Create.module.scss';

const Create = () => {
  const { isLoading, fetchGet } = useFetch();

  const [isRegistryChecked, setIsRegistryChecked] = useState<boolean>(false);
  const [registryNumber, setRegistryNumber] = useState<string | null>(null);

  const [memberData, setMemberData] = useState<MemberDocument | null>(null);

  const updateRegistryNumber = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.validity.valid) setRegistryNumber(e.target.value);
      else setRegistryNumber(null);
    },
    []
  );

  const checkRegistry = useCallback(async () => {
    const member = await fetchGet<MemberDocument>(
      `${API_URLS.MEMBERS}/${registryNumber}?by=registry`
    );

    setMemberData(member);
    setIsRegistryChecked(true);
  }, [fetchGet, registryNumber]);

  if (isRegistryChecked) {
    if (!memberData) return redirect(`/create/member/${registryNumber}`);
    return redirect(`/members/${memberData.memberId}`);
  }

  return (
    <div className={styles.create}>
      <h1>Enter Registry Number:</h1>
      <p>Please make sure you use the proper format: YYYY-XXXXX</p>
      <input
        type="text"
        onChange={updateRegistryNumber}
        pattern="\d{4}-\d{5}"
      />
      <button
        onClick={checkRegistry}
        disabled={!registryNumber || registryNumber === '' || isLoading}>
        Submit
      </button>
    </div>
  );
};

export default withAdminCheck(Create);
