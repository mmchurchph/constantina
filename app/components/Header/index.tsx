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
      {!user && (
        <div className={styles.user}>
          <SignInButton />
        </div>
      )}
      {user && (
        <div className={styles.user}>
          {email && <p>{email}</p>}
          <UserButton />
        </div>
      )}
    </header>
  );
};
