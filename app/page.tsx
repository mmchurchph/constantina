'use client';

import Link from 'next/link';
import { ChangeEvent, useCallback, useState } from 'react';

import { useApi, useData } from '@/hooks';
import styles from '@/styles/page.module.scss';

const Home = () => {
  const [code, setCode] = useState<string>('');
  const { isLoading, fetchGet } = useApi('/api/admins');
  const { admin, updateAdmin } = useData();

  const updateCode = (evt: ChangeEvent<HTMLInputElement>) => {
    setCode(evt.target.value.toUpperCase());
  };

  const authenticate = useCallback(async () => {
    const adminData = await fetchGet(code);
    updateAdmin(adminData);
  }, [code, fetchGet, updateAdmin]);

  let description = 'Please enter your Admin code:';
  if (admin === null) description = 'Code Invalid. Please try again:';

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
