import { useCallback, useState } from 'react';

/**
 * Provides typed fetch wrappers for all HTTP methods used in the app.
 *
 * Manages a shared `isLoading` state across all requests. On failure, errors
 * are logged to the console and the method returns `null` or `[]`.
 *
 * @returns An object containing `isLoading` and the fetch methods.
 */
export const useFetch = () => {
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Sends a DELETE request.
   *
   * @param url - The endpoint URL.
   * @returns The parsed response body, or `null` on failure.
   */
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

  /**
   * Sends a GET request and returns a single resource.
   *
   * @param url - The endpoint URL.
   * @returns The parsed response body, or `null` on failure.
   */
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

  /**
   * Sends a GET request and returns a list of resources.
   *
   * @param url - The endpoint URL.
   * @returns The parsed response array, or `[]` on failure.
   */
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

  /**
   * Sends a PATCH request with a JSON body.
   *
   * @param url - The endpoint URL.
   * @param payload - The partial update payload or a string body.
   * @returns The parsed response body, or `null` on failure.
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

  /**
   * Sends a POST request with a JSON body.
   *
   * @param url - The endpoint URL.
   * @param payload - The request body to serialize.
   * @returns The parsed response body, or `null` on failure.
   */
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
