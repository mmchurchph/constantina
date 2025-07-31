'use client';

import { redirect } from 'next/navigation';
import { useCallback, useState } from 'react';

import { API_URLS } from '@/constants/api';
import { useFetch, useData } from '@/hooks';
import { MemberDocument } from '@/types/member';

import styles from './Create.module.scss';

const Create = () => {
  const { isLoading, fetchGet } = useFetch();
  const { admin, updateStateRegistryNumber } = useData();

  const [isRegistryChecked, setIsRegistryChecked] = useState<boolean>(false);
  const [registryNumber, setRegistryNumber] = useState<string | null>(null);

  const [memberData, setMemberData] = useState<MemberDocument | null>(null);

  const updateRegistryNumber = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setRegistryNumber(e.target.value);
    },
    []
  );

  const checkRegistry = useCallback(async () => {
    const member = await fetchGet<MemberDocument>(
      `${API_URLS.MEMBERS}/${registryNumber}?by=registry`
    );

    setMemberData(member);
    setIsRegistryChecked(true);
    updateStateRegistryNumber(registryNumber);
  }, [fetchGet, registryNumber, updateStateRegistryNumber]);

  if (!admin) return redirect('/');

  if (isRegistryChecked) {
    if (!memberData) return redirect('/create/member');
    return redirect(`/members/${memberData.memberId}`);
  }

  return (
    <div className={styles.create}>
      <h1>Enter Registry Number:</h1>
      <input type="text" onChange={updateRegistryNumber} />
      <button
        onClick={checkRegistry}
        disabled={!registryNumber || registryNumber === '' || isLoading}>
        Submit
      </button>
    </div>
  );
};

export default Create;
