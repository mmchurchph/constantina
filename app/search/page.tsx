'use client';

import Link from 'next/link';
import { useCallback, useRef, useState } from 'react';

import { ExternalLinkIcon } from '@/components/Icons';
import { Loading } from '@/components/Loading';
import { API_URLS, MEMBER_SEARCH_LIMIT } from '@/constants/api';
import { useFetch } from '@/hooks';
import { formatDate, formatMemberName, withAdminCheck } from '@/lib/helpers';
import { MemberSearchItem, MemberSearchResult } from '@/types/member';

import styles from './Search.module.scss';

const buildUrl = (filters: URLSearchParams, skip: number) => {
  const params = new URLSearchParams(filters);
  params.set('limit', String(MEMBER_SEARCH_LIMIT));
  params.set('skip', String(skip));
  return `${API_URLS.MEMBERS}?${params.toString()}`;
};

const Search = () => {
  const { isLoading, fetchGet } = useFetch();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [registryNumber, setRegistryNumber] = useState('');

  const [results, setResults] = useState<MemberSearchItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasLoadMoreError, setHasLoadMoreError] = useState(false);

  // Filters captured at search time so Load More pages through the same query
  const filtersRef = useRef<URLSearchParams | null>(null);
  // Incremented on every new search/clear so stale responses are discarded
  const requestIdRef = useRef(0);

  const hasInput = firstName || lastName || birthDate || registryNumber;
  const isSearching = isLoading && !isLoadingMore;

  const handleSearch = useCallback(async () => {
    const filters = new URLSearchParams();
    if (firstName) filters.set('firstName', firstName);
    if (lastName) filters.set('lastName', lastName);
    if (birthDate) filters.set('birthDate', birthDate);
    if (registryNumber) filters.set('registryNumber', registryNumber);

    const requestId = ++requestIdRef.current;
    filtersRef.current = filters;
    setIsLoadingMore(false);
    setHasLoadMoreError(false);

    const data = await fetchGet<MemberSearchResult>(buildUrl(filters, 0));
    if (requestId !== requestIdRef.current) return;

    setResults(data?.members ?? []);
    setHasMore(data?.hasMore ?? false);
    setHasSearched(true);
  }, [birthDate, fetchGet, firstName, lastName, registryNumber]);

  const handleLoadMore = useCallback(async () => {
    if (!filtersRef.current) return;

    const requestId = requestIdRef.current;
    setIsLoadingMore(true);
    setHasLoadMoreError(false);

    const data = await fetchGet<MemberSearchResult>(
      buildUrl(filtersRef.current, results.length),
    );
    if (requestId !== requestIdRef.current) return;

    setIsLoadingMore(false);

    if (!data) {
      setHasLoadMoreError(true);
      return;
    }

    setResults(prev => [...prev, ...data.members]);
    setHasMore(data.hasMore);
  }, [fetchGet, results.length]);

  const handleClear = useCallback(() => {
    requestIdRef.current++;
    filtersRef.current = null;
    setFirstName('');
    setLastName('');
    setBirthDate('');
    setRegistryNumber('');
    setResults([]);
    setHasMore(false);
    setHasSearched(false);
    setIsLoadingMore(false);
    setHasLoadMoreError(false);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && hasInput && !isLoading) handleSearch();
    },
    [handleSearch, hasInput, isLoading],
  );

  if (isLoading && !hasSearched) return <Loading />;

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
          <button onClick={handleSearch} disabled={!hasInput || isLoading}>
            {isSearching ? 'Searching...' : 'Search'}
          </button>
          <button onClick={handleClear} disabled={!hasInput && !hasSearched}>
            Clear
          </button>
        </div>
      </div>

      {hasSearched && (
        <div className={styles.results}>
          <h2>Results ({results.length}{hasMore ? '+' : ''})</h2>
          {results.length > 0 ? (
            <>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th className={styles.center}>Registry Number</th>
                    <th>Date of Birth</th>
                    <th className={styles.center}>Baptism</th>
                    <th className={styles.center}>Confirmation</th>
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
                          <ExternalLinkIcon />
                        </Link>
                      </td>
                      <td className={styles.center}>
                        {member.registry_number.startsWith('null_')
                          ? <span className={styles.none}>None ⚠️</span>
                          : member.registry_number}
                      </td>
                      <td>
                        {formatDate(member.birth_date) ?? (
                          <span className={styles.none}>Invalid ⚠️</span>
                        )}
                      </td>
                      <td className={styles.center}>
                        {member.has_baptism ? (
                          <span className={styles.check}>✓</span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className={styles.center}>
                        {member.has_confirmation ? (
                          <span className={styles.check}>✓</span>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {hasMore && (
                <button
                  className={styles.loadMore}
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}>
                  {isLoadingMore ? 'Loading...' : 'Load More'}
                </button>
              )}
              {hasLoadMoreError && (
                <p className={styles.error}>
                  Failed to load more results. Please try again.
                </p>
              )}
            </>
          ) : (
            <p className={styles.empty}>No members found.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default withAdminCheck(Search);
