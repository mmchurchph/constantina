'use client';

import Link from 'next/link';

import { useCallback, useEffect, useRef, useState } from 'react';

import { Admin } from '@mmchurchph/core';

import { CodeInput } from '@/components/CodeInput';
import { LockIcon } from '@/components/Icons';
import { Loading } from '@/components/Loading';
import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';
import styles from '@/styles/page.module.scss';

const getSecondsLeft = (until: number) =>
  Math.max(Math.ceil((until - Date.now()) / 1000), 0);

// As "m:ss"
const formatCountdown = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/**
 * Asks for an admin code when there's no session, otherwise greets the admin
 * and links to creating and searching records.
 */
const Home = () => {
  const [code, setCode] = useState<string>('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(true);
  const [failedAttempts, setFailedAttempts] = useState<number>(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  const { isLoading, fetchGet, fetchPost } = useFetch();
  const { admin, updateStateAdmin } = useData();

  const hasCheckedSession = useRef(false);
  const isLocked = lockedUntil !== null;

  const lock = useCallback((until: string) => {
    const time = Date.parse(until);

    setLockedUntil(time);
    setSecondsLeft(getSecondsLeft(time));
  }, []);

  useEffect(() => {
    if (hasCheckedSession.current) return;
    hasCheckedSession.current = true;

    const checkSession = async () => {
      if (!admin) {
        const result = await fetchGet<Admin | null>(API_URLS.SESSION);

        updateStateAdmin(result.ok ? result.data : null);

        // Keeps code entry locked after a reload
        if (result.ok && !result.data) {
          const lockout = await fetchGet<string | null>(
            API_URLS.SESSION_LOCKOUT,
          );

          if (lockout.ok && lockout.data) lock(lockout.data);
        }
      }

      setIsCheckingSession(false);
    };

    checkSession();
  }, [admin, fetchGet, lock, updateStateAdmin]);

  useEffect(() => {
    if (lockedUntil === null) return;

    const interval = setInterval(() => {
      const seconds = getSecondsLeft(lockedUntil);

      setSecondsLeft(seconds);

      if (seconds > 0) return;

      setLockedUntil(null);
      // Remounts the code input, which focuses the first box again
      setFailedAttempts(attempts => attempts + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [lockedUntil]);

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
        // The lock has its own message, with the countdown
        if (result.lockedUntil) lock(result.lockedUntil);
        else setLoginError(result.error);

        setCode('');
        setFailedAttempts(attempts => attempts + 1);
        return;
      }

      setCode('');
      updateStateAdmin(result.data);
    },
    [fetchPost, lock, updateStateAdmin],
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
              disabled={isLocked}
              readOnly={isLoading}
              onChange={updateCode}
            />
            {isLocked && (
              <>
                <p className={styles.lock}>
                  <LockIcon />
                </p>
                <p className={styles.error}>
                  Too many incorrect codes.
                  <br />
                  Try again in {formatCountdown(secondsLeft)}.
                </p>
              </>
            )}
            {/* The route's message, e.g. an invalid code */}
            {loginError && <p className={styles.error}>{loginError}</p>}
            <button
              type="submit"
              disabled={code.length < 5 || isLoading || isLocked}>
              Submit
            </button>
          </form>
        </>
      )}
    </div>
  );
};

export default Home;
