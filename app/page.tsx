'use client';

import Link from 'next/link';

import { useCallback, useEffect, useRef, useState } from 'react';

import { Admin } from '@mmchurchph/core';

import { CodeInput } from '@/components/CodeInput';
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
  const [failedAttempts, setFailedAttempts] = useState<number>(0);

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

  const updateCode = (value: string) => {
    setLoginError(null);
    setCode(value);
  };

  const authenticate = useCallback(
    async (adminCode: string) => {
      const result = await fetchPost<Admin, { code: string }>(
        API_URLS.SESSION,
        { code: adminCode },
      );

      if (!result.ok) {
        setLoginError(result.error);
        setCode('');
        setFailedAttempts(attempts => attempts + 1);
        return;
      }

      setCode('');
      updateStateAdmin(result.data);
    },
    [fetchPost, updateStateAdmin],
  );

  if (isCheckingSession) return <Loading />;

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
          <p>Please enter your Admin code</p>
          {/* Enter submits once the button is enabled, i.e. the code is complete */}
          <form
            onSubmit={evt => {
              evt.preventDefault();
              authenticate(code);
            }}>
            {/* Remounting after a failed attempt puts the cursor back on the first box */}
            <CodeInput
              key={failedAttempts}
              value={code}
              readOnly={isLoading}
              onChange={updateCode}
            />
            {/* The route's message, e.g. an invalid code or too many attempts */}
            {loginError && <p className={styles.error}>{loginError}</p>}
            <button type="submit" disabled={code.length < 5 || isLoading}>
              Submit
            </button>
          </form>
        </>
      )}
    </div>
  );
};

export default Home;
