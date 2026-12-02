'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useCallback } from 'react';

import { SignInButton, UserButton, useUser } from '@clerk/nextjs';

import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';

import styles from './Header.module.scss';

/**
 * The app header: the Clerk user, and a logout button for the signed-in admin.
 */
export const Header = () => {
  const router = useRouter();
  const { user } = useUser();
  const { admin, updateStateAdmin } = useData();
  const { fetchDelete, isLoading } = useFetch();

  const email = user?.primaryEmailAddress?.emailAddress;

  // Signs out locally even if the request fails, so the code is asked again
  const logout = useCallback(async () => {
    await fetchDelete<null>(API_URLS.SESSION);
    updateStateAdmin(null);
    router.push('/');
  }, [fetchDelete, router, updateStateAdmin]);

  return (
    <header className={styles.header}>
      <h1>
        <Link href="/">Constantina</Link>
      </h1>
      <div className={styles.user}>
        {user ? (
          <>
            {email && <p>{email}</p>}
            {admin && (
              <button onClick={logout} disabled={isLoading}>
                Log Out {admin.name}
              </button>
            )}
            <UserButton />
          </>
        ) : (
          <SignInButton />
        )}
      </div>
    </header>
  );
};
