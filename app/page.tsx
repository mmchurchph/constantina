'use client';

import Link from 'next/link';
import { ChangeEvent, useCallback, useEffect, useState } from 'react';

import type { Admin } from '@mmchurchph/types';

import { API_URLS } from '@/constants/api';
import { useFetch, useData } from '@/hooks';
import { getAdminSession, setAdminSession } from '@/lib/adminSession';

import styles from '@/styles/page.module.scss';

const Home = () => {
  const [code, setCode] = useState<string>('');
  const [isAdminVerified, setIsAdminVerified] = useState<boolean>(() => !!getAdminSession());
  const [hasAttempted, setHasAttempted] = useState<boolean>(false);

  const { isLoading, fetchPatch } = useFetch();
  const { admin, updateStateAdmin } = useData();

  useEffect(() => {
    const savedAdmin = getAdminSession();
    if (savedAdmin) updateStateAdmin(savedAdmin);
  }, [updateStateAdmin]);

  const updateCode = (evt: ChangeEvent<HTMLInputElement>) => {
    if (hasAttempted) setHasAttempted(false);
    setCode(evt.target.value.toUpperCase());
  };

  const authenticate = useCallback(async () => {
    const url = `${API_URLS.ADMINS}/${code}`;
    const adminData = await fetchPatch<Admin>(url, {});

    updateStateAdmin(adminData);
    setAdminSession(adminData);
    setHasAttempted(true);
    if (adminData) setIsAdminVerified(true);
  }, [code, fetchPatch, updateStateAdmin]);

  let description = 'Please enter your Admin code:';

  if (!isLoading && hasAttempted && !admin) {
    description = 'Code Invalid. Please try again:';
  }

  return (
    <div className={styles.launchpad}>
      {admin && (
        <>
          <h1>Hello {admin.name}</h1>
          <p>What would you like to do today?</p>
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
          <h1>HELLO</h1>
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
