'use client';

import Link from 'next/link';

import { SignInButton, UserButton, useUser } from '@clerk/nextjs';

import styles from './Header.module.scss';

export const Header = () => {
  const { user } = useUser();

  const email = user?.primaryEmailAddress?.emailAddress;

  return (
    <header className={styles.header}>
      <h1>
        <Link href="/">Constantina</Link>
      </h1>
      <div className={styles.user}>
        {user ? (
          <>
            {email && <p>{email}</p>}
            <UserButton />
          </>
        ) : (
          <SignInButton />
        )}
      </div>
    </header>
  );
};
