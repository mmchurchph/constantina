import { useCallback, useState } from 'react';

export const useFetch = () => {
  const [loadingCount, setLoadingCount] = useState(0);
  const isLoading = loadingCount > 0;

  const fetchDelete = useCallback(async <T>(url: string, payload?: unknown): Promise<T | null> => {
    setLoadingCount(c => c + 1);
    try {
      const response = await fetch(url, {
        method: 'DELETE',
        ...(payload !== undefined && {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }),
      });
      if (!response.ok) throw new Error('Constantina: DELETE Request Failed');
      return await response.json() as T;
    } catch {
      return null;
    } finally {
      setLoadingCount(c => c - 1);
    }
  }, []);

  const fetchGet = useCallback(async <T>(url: string): Promise<T | null> => {
    setLoadingCount(c => c + 1);
    try {
      const response = await fetch(url);
      if (response.status === 404) return null;
      if (!response.ok) throw new Error('Constantina: GET Request Failed');
      return await response.json() as T;
    } catch {
      return null;
    } finally {
      setLoadingCount(c => c - 1);
    }
  }, []);

  const fetchGetList = useCallback(async <T>(url: string): Promise<T[]> => {
    setLoadingCount(c => c + 1);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Constantina: GET Request Failed');
      return await response.json() as T[];
    } catch {
      return [];
    } finally {
      setLoadingCount(c => c - 1);
    }
  }, []);

  const fetchPatch = useCallback(
    async <T>(url: string, payload: unknown): Promise<T | null> => {
      setLoadingCount(c => c + 1);
      try {
        const response = await fetch(url, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error('Constantina: PATCH Request Failed');
        return await response.json() as T;
      } catch {
        return null;
      } finally {
        setLoadingCount(c => c - 1);
      }
    },
    []
  );

  const fetchPost = useCallback(
    async <T>(url: string, payload: unknown): Promise<T | null> => {
      setLoadingCount(c => c + 1);
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error('Constantina: POST Request Failed');
        return await response.json() as T;
      } catch {
        return null;
      } finally {
        setLoadingCount(c => c - 1);
      }
    },
    []
  );

  return {
    isLoading,
    fetchDelete,
    fetchGet,
    fetchGetList,
    fetchPatch,
    fetchPost,
  };
};
