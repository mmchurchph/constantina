import { useCallback, useState } from 'react';

export const useFetch = () => {
  const [isLoading, setIsLoading] = useState(false);

  const fetchDelete = useCallback(async <T>(url: string): Promise<T | null> => {
    setIsLoading(true);
    try {
      const response = await fetch(url, { method: 'DELETE' });
      if (!response.ok) throw new Error('Constantina: DELETE Request Failed');
      return await response.json() as T;
    } catch (error) {
      console.error(error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchGet = useCallback(async <T>(url: string): Promise<T | null> => {
    setIsLoading(true);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Constantina: GET Request Failed');
      return await response.json() as T;
    } catch (error) {
      console.error(error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchGetList = useCallback(async <T>(url: string): Promise<T[]> => {
    setIsLoading(true);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Constantina: GET Request Failed');
      return await response.json() as T[];
    } catch (error) {
      console.error(error);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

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
        return await response.json() as T;
      } catch (error) {
        console.error(error);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const fetchPost = useCallback(
    async <T>(url: string, payload: unknown): Promise<T | null> => {
      setIsLoading(true);
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error('Constantina: POST Request Failed');
        return await response.json() as T;
      } catch (error) {
        console.error(error);
        return null;
      } finally {
        setIsLoading(false);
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
