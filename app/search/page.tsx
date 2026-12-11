'use client';

import Link from 'next/link';
import { useCallback, useRef, useState } from 'react';

import {
  formatDate,
  formatPersonNameLastFirst,
  MemberSearchItem,
  Page,
} from '@mmchurchph/core';

import { ExternalLinkIcon } from '@/components/Icons';
import { Loading } from '@/components/Loading';
import { API_URLS } from '@/constants/api';
import { useFetch } from '@/hooks';
import { withAdminCheck } from '@/lib/helpers';

import styles from './Search.module.scss';

const MIN_SEARCH_LENGTH = 2;

const buildUrl = (filters: URLSearchParams, skip: number) => {
  const params = new URLSearchParams(filters);
  params.set('skip', String(skip));
  return `${API_URLS.MEMBERS}?${params.toString()}`;
};

/**
 * Searches members by first and last name, a page at a time, showing which
 * records each has.
 */
const Search = () => {
  const { isLoading, fetchGet } = useFetch();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const [results, setResults] = useState<MemberSearchItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  // Inputs of the last successful search, used to block repeat searches
  const [lastSearch, setLastSearch] = useState<{
    firstName: string;
    lastName: string;
  } | null>(null);

  // Filters captured at search time so Load More pages through the same query
  const filtersRef = useRef<URLSearchParams | null>(null);
  // Incremented on every new search/clear so stale responses are discarded
  const requestIdRef = useRef(0);

  // One field long enough is enough, so an initial can narrow the other
  const hasInput = [firstName, lastName].some(
    value => value.trim().length >= MIN_SEARCH_LENGTH,
  );
  const isSearching = isLoading && !isLoadingMore;
  const isUnchanged =
    lastSearch?.firstName === firstName && lastSearch?.lastName === lastName;
  const canSearch = hasInput && !isSearching && !isUnchanged;

  const handleSearch = useCallback(async () => {
    const filters = new URLSearchParams();
    if (firstName) filters.set('firstName', firstName);
    if (lastName) filters.set('lastName', lastName);

    const requestId = ++requestIdRef.current;
    filtersRef.current = filters;
    setIsLoadingMore(false);
    setLoadMoreError(null);

    const result = await fetchGet<Page<MemberSearchItem>>(buildUrl(filters, 0));
    if (requestId !== requestIdRef.current) return;

    setSearchError(result.ok ? null : `Failed to search. ${result.error}`);
    setResults(result.ok ? result.data.data : []);
    setHasMore(result.ok && result.data.hasMore);
    setHasSearched(true);
    // A failed search can be retried with the same inputs
    setLastSearch(result.ok ? { firstName, lastName } : null);
  }, [fetchGet, firstName, lastName]);

  const handleLoadMore = useCallback(async () => {
    if (!filtersRef.current) return;

    const requestId = requestIdRef.current;
    setIsLoadingMore(true);
    setLoadMoreError(null);

    const result = await fetchGet<Page<MemberSearchItem>>(
      buildUrl(filtersRef.current, results.length),
    );
    if (requestId !== requestIdRef.current) return;

    setIsLoadingMore(false);

    if (!result.ok) {
      setLoadMoreError(`Failed to load more results. ${result.error}`);
      return;
    }

    setResults(prev => [...prev, ...result.data.data]);
    setHasMore(result.data.hasMore);
  }, [fetchGet, results.length]);

  const handleClear = useCallback(() => {
    requestIdRef.current++;
    filtersRef.current = null;
    setFirstName('');
    setLastName('');
    setResults([]);
    setHasMore(false);
    setHasSearched(false);
    setIsLoadingMore(false);
    setSearchError(null);
    setLoadMoreError(null);
    setLastSearch(null);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && canSearch) handleSearch();
    },
    [canSearch, handleSearch],
  );

  return (
    <div className={styles.search}>
      <h1>Search Members</h1>
      <div className={styles.form} onKeyDown={handleKeyDown}>
        <div className={styles.fields}>
          <input
            type="text"
            placeholder="Last Name"
            aria-label="Last Name"
            autoFocus
            value={lastName}
            onChange={e => setLastName(e.target.value)}
          />
          <input
            type="text"
            placeholder="First Name"
            aria-label="First Name"
            value={firstName}
            onChange={e => setFirstName(e.target.value)}
          />
        </div>
        <div className={styles.actions}>
          <Link href="/">Cancel</Link>
          <button onClick={handleSearch} disabled={!canSearch}>
            Search
          </button>
        </div>
      </div>

      {isSearching && (
        <div className={styles.loading}>
          <Loading />
        </div>
      )}

      {hasSearched && !isSearching && (
        <div className={styles.results}>
          <div className={styles.resultsHeader}>
            <h2>
              Results ({results.length}
              {hasMore ? '+' : ''})
            </h2>
            {results.length > 0 && <button onClick={handleClear}>Clear</button>}
          </div>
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
                          {formatPersonNameLastFirst(member)}
                          <ExternalLinkIcon />
                        </Link>
                        {member.deleted_at && (
                          <span className={styles.deleted}>Deleted</span>
                        )}
                      </td>
                      <td className={styles.center}>
                        {member.registry_number ?? (
                          <span className={styles.none}>None ⚠️</span>
                        )}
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
              {loadMoreError && <p className={styles.error}>{loadMoreError}</p>}
            </>
          ) : searchError ? (
            <p className={styles.error}>{searchError}</p>
          ) : (
            <p className={styles.empty}>No members found.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default withAdminCheck(Search);
