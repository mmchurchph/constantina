'use client';

import Link from 'next/link';
import { ChangeEvent, useCallback, useEffect, useState } from 'react';

import { API_URLS } from '@/constants/api';
import { useFetch, useData } from '@/hooks';
import { AdminDocument } from '@/types/admin';
import { OfficiantDocument } from '@/types/officiant';

import styles from '@/styles/page.module.scss';

const Home = () => {
  const [code, setCode] = useState<string>('');
  const [isAdminVerified, setIsAdminVerified] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  const { isLoading, fetchGetList, fetchPatch } = useFetch();
  const { admin, updateStateAdmin, updateStateOfficiants } = useData();

  const updateCode = (evt: ChangeEvent<HTMLInputElement>) => {
    if (isAdminVerified) setIsAdminVerified(false);
    setCode(evt.target.value.toUpperCase());
  };

  const authenticate = useCallback(async () => {
    const url = `${API_URLS.ADMINS}/${code}`;
    const adminData = await fetchPatch<AdminDocument>(url, {});
    updateStateAdmin(adminData);
    setIsAdminVerified(true);
  }, [code, fetchPatch, updateStateAdmin]);

  useEffect(() => {
    if (isInitialized) return;
    setIsInitialized(true);

    const getOfficiantList = async () => {
      const officiants = await fetchGetList<OfficiantDocument>(
        API_URLS.OFFICIANTS
      );

      updateStateOfficiants(officiants);
    };

    getOfficiantList();
  }, [isInitialized, fetchGetList, updateStateOfficiants]);

  let description = 'Please enter your Admin code:';

  if (!isLoading && isAdminVerified && admin === null) {
    description = 'Code Invalid. Please try again:';
  }

  return (
    <div className={styles.launchpad}>
      {admin && (
        <>
          <h1>Hello {admin.name}</h1>
          <h2>Select One</h2>
          <div className={styles.links}>
            <Link className={styles.link} href="/create">
              Create New Record
            </Link>
            <Link className={styles.link} href="/search">
              Search Records
            </Link>
          </div>
        </>
      )}
      {!admin && (
        <>
          <h1>Hello World!</h1>
          <p>{description}</p>
          <input
            type="text"
            placeholder="Enter code"
            maxLength={5}
            value={code}
            onChange={updateCode}
          />
          <button
            onClick={authenticate}
            disabled={code.length < 5 || isLoading}>
            Submit
          </button>
        </>
      )}
    </div>
  );
};

export default Home;
