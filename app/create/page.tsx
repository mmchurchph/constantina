'use client';

import { redirect } from 'next/navigation';
import { useCallback, useState } from 'react';

import { API_URLS } from '@/constants/api';
import { useApi, useData } from '@/hooks';
import { MemberData } from '@/types/member';

import styles from './Create.module.scss';

const Create = () => {
  const { isLoading, fetchGet } = useApi();
  const { admin, updateStateRegistryNumber } = useData();

  const [isRegistryChecked, setIsRegistryChecked] = useState<boolean>(false);
  const [registryNumber, setRegistryNumber] = useState<string | null>(null);

  const [data, setData] = useState<MemberData>({
    member: null,
    baptism: null,
    confirmation: null,
  });

  const updateRegistryNumber = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setRegistryNumber(e.target.value);
    },
    []
  );

  const checkRegistry = useCallback(async () => {
    const memberData = await fetchGet(
      API_URLS.MEMBERS,
      registryNumber!,
      'type=registry'
    );

    setData(memberData);
    setIsRegistryChecked(true);
    updateStateRegistryNumber(registryNumber);
  }, [fetchGet, registryNumber, updateStateRegistryNumber]);

  if (!admin) return redirect('/');

  if (isRegistryChecked) {
    if (!data.member) return redirect('/create/member');
    return redirect(`/member/${data.member.memberId}`);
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
