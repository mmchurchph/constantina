'use client';

import Link from 'next/link';
import { useCallback, useState } from 'react';

import type { Member } from '@mmchurchph/types';

import { Loading } from '@/components/Loading';
import { API_URLS } from '@/constants/api';
import { useFetch } from '@/hooks';
import { formatDate, formatMemberName, withAdminCheck } from '@/lib/helpers';

import styles from './Search.module.scss';

const Search = () => {
  const { isLoading, fetchGetList } = useFetch();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [registryNumber, setRegistryNumber] = useState('');

  const [results, setResults] = useState<Member[] | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const hasInput = firstName || lastName || birthDate || registryNumber;

  const handleSearch = useCallback(async () => {
    const params = new URLSearchParams();
    if (firstName) params.set('firstName', firstName);
    if (lastName) params.set('lastName', lastName);
    if (birthDate) params.set('birthDate', birthDate);
    if (registryNumber) params.set('registryNumber', registryNumber);

    const members = await fetchGetList<Member>(
      `${API_URLS.MEMBERS}?${params.toString()}`,
    );

    setResults(members);
    setHasSearched(true);
  }, [birthDate, fetchGetList, firstName, lastName, registryNumber]);

  const handleClear = useCallback(() => {
    setFirstName('');
    setLastName('');
    setBirthDate('');
    setRegistryNumber('');
    setResults(null);
    setHasSearched(false);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && hasInput) handleSearch();
    },
    [handleSearch, hasInput],
  );

  if (isLoading) return <Loading />;

  return (
    <div className={styles.search}>
      <h1>Search Members</h1>
      <div className={styles.form} onKeyDown={handleKeyDown}>
        <label>
          Last Name
          <input
            type="text"
            value={lastName}
            onChange={e => setLastName(e.target.value)}
          />
        </label>
        <label>
          First Name
          <input
            type="text"
            value={firstName}
            onChange={e => setFirstName(e.target.value)}
          />
        </label>
        <label>
          Date of Birth
          <input
            type="date"
            value={birthDate}
            onChange={e => setBirthDate(e.target.value)}
          />
        </label>
        <label>
          Registry Number
          <input
            type="text"
            value={registryNumber}
            onChange={e => setRegistryNumber(e.target.value)}
          />
        </label>
        <div className={styles.actions}>
          <button onClick={handleSearch} disabled={!hasInput}>
            Search
          </button>
          <button onClick={handleClear} disabled={!hasInput && !hasSearched}>
            Clear
          </button>
        </div>
      </div>

      {hasSearched && (
        <div className={styles.results}>
          <h2>Results ({results?.length ?? 0})</h2>
          {results && results.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Registry Number</th>
                  <th>Date of Birth</th>
                </tr>
              </thead>
              <tbody>
                {results.map(member => (
                  <tr key={member.member_id}>
                    <td>
                      <Link
                        href={`/members/${member.member_id}`}
                        target="_blank"
                        rel="noopener noreferrer">
                        {formatMemberName(member)}
                      </Link>
                    </td>
                    <td>{member.registry_number}</td>
                    <td>{formatDate(member.birth_date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className={styles.empty}>No members found.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default withAdminCheck(Search);
