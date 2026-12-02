'use client';

import Link from 'next/link';

import { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';

import { Admin } from '@mmchurchph/core';

import { Loading } from '@/components/Loading';
import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';
import styles from '@/styles/page.module.scss';

/**
 * Asks for an admin code when there's no session, otherwise greets the admin
 * and links to creating and searching records.
 */
const Home = () => {
  const [code, setCode] = useState<string>('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(true);

  const { isLoading, fetchGet, fetchPost } = useFetch();
  const { admin, updateStateAdmin } = useData();

  const hasCheckedSession = useRef(false);

  useEffect(() => {
    if (hasCheckedSession.current) return;
    hasCheckedSession.current = true;

    const checkSession = async () => {
      if (!admin) {
        const result = await fetchGet<Admin | null>(API_URLS.SESSION);

        updateStateAdmin(result.ok ? result.data : null);
      }

      setIsCheckingSession(false);
    };

    checkSession();
  }, [admin, fetchGet, updateStateAdmin]);

  const updateCode = (evt: ChangeEvent<HTMLInputElement>) => {
    setLoginError(null);
    setCode(evt.target.value.toUpperCase());
  };

  const authenticate = useCallback(async () => {
    const result = await fetchPost<Admin, { code: string }>(API_URLS.SESSION, {
      code,
    });

    if (!result.ok) {
      setLoginError(result.error);
      return;
    }

    updateStateAdmin(result.data);
  }, [code, fetchPost, updateStateAdmin]);

  if (isCheckingSession) return <Loading />;

  // The route's message, e.g. an invalid code or too many attempts
  const description = loginError ?? 'Please enter your Admin code:';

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
            autoFocus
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
