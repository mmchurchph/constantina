import { useCallback, useState } from 'react';
import { AdminDocument } from '@/types/admin';

export const useFetch = () => {
  const [isLoading, setIsLoading] = useState(false);

  /**
   * fetchDelete
   */
  const fetchDelete = useCallback(async <T>(url: string): Promise<T | null> => {
    setIsLoading(true);

    try {
      const response = await fetch(url, { method: 'DELETE' });
      if (!response.ok) throw new Error('Constantina: DELETE Request Failed');

      const data = await response.json();

      setIsLoading(false);
      return data as T;
    } catch (error) {
      console.error(error);

      setIsLoading(false);
      return null;
    }
  }, []);

  /**
   * fetchGet
   */
  const fetchGet = useCallback(async <T>(url: string): Promise<T | null> => {
    setIsLoading(true);

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Constantina: GET Request Failed');

      const data = await response.json();

      setIsLoading(false);
      return data as T;
    } catch (error) {
      console.error(error);

      setIsLoading(false);
      return null;
    }
  }, []);

  /**
   * fetchGetArray
   */
  const fetchGetList = useCallback(async <T>(url: string): Promise<T[]> => {
    setIsLoading(true);

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Constantina: GET Request Failed');

      const data = await response.json();

      setIsLoading(false);
      return (data as T[]) ?? [];
    } catch (error) {
      console.error(error);

      setIsLoading(false);
      return [];
    }
  }, []);

  /**
   * fetchPatch
   */
  const fetchPatch = useCallback(
    async <T>(url: string, payload: Partial<T> | string): Promise<T | null> => {
      setIsLoading(true);

      try {
        const response = await fetch(url, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) throw new Error('Constantina: PATCH Request Failed');

        const data = await response.json();

        setIsLoading(false);
        return data as T;
      } catch (error) {
        console.error(error);

        setIsLoading(false);
        return null;
      }
    },
    []
  );

  /**
   * fetchPost
   */
  const fetchPost = useCallback(
    async <T>(
      url: string,
      payload: { admin: AdminDocument; payload: Partial<T> }
    ): Promise<T | null> => {
      setIsLoading(true);

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) throw new Error('Constantina: POST Request Failed');

        const data = await response.json();

        setIsLoading(false);
        return data as T;
      } catch (error) {
        console.error(error);

        setIsLoading(false);
        return null;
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
