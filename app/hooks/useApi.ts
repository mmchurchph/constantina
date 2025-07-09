import { useCallback, useState } from 'react';

interface State {
  payload: string | null;
  isLoading: boolean;
}

const initialState = {
  payload: null,
  isLoading: false,
};

export const useApi = (url: string) => {
  const [data, setData] = useState<State>(initialState);

  const fetchDelete = useCallback(
    async (id: string) => {
      setData(prev => ({
        ...prev,
        payload: id,
        isLoading: true,
      }));

      try {
        const res = await fetch(`${url}/${id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

        const response = await res.json();

        setData(prev => ({
          ...prev,
          payload: null,
          isLoading: false,
        }));

        return response;
      } catch (error) {
        console.error(error);
      }
    },
    [url]
  );

  const fetchGet = useCallback(
    async (id: string) => {
      setData(prev => ({
        ...prev,
        isLoading: true,
      }));

      try {
        const res = await fetch(`${url}/${id}`);

        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

        const response = await res.json();

        setData(prev => ({
          ...prev,
          isLoading: false,
        }));

        return response;
      } catch (error) {
        console.error(error);
      }
    },
    [url]
  );

  const fetchPatch = useCallback(
    async (id: string, type: string, data?: Record<string, string>) => {
      setData(prev => ({
        ...prev,
        payload: id,
        isLoading: true,
      }));

      try {
        const res = await fetch(`${url}/${id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ type, data }),
        });

        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

        const response = await res.json();

        setData(prev => ({
          ...prev,
          payload: null,
          isLoading: false,
        }));

        return response;
      } catch (error) {
        console.error(error);
      }
    },
    [url]
  );

  const fetchPost = useCallback(
    async (payload: Record<string, string>) => {
      const payloadString = JSON.stringify(payload);

      setData(prev => ({
        ...prev,
        payload: payloadString,
        isLoading: true,
      }));

      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: payloadString,
        });

        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

        const response = await res.json();

        setData(prev => ({
          ...prev,
          payload: null,
          isLoading: false,
        }));

        return response;
      } catch (error) {
        console.error(error);
      }
    },
    [url]
  );

  return {
    ...data,
    fetchDelete,
    fetchGet,
    fetchPatch,
    fetchPost,
  };
};
