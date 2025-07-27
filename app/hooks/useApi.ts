import { useCallback, useState } from 'react';

import { AdminDocument } from '@/types/admin';
import { AuditDocument } from '@/types/audit';
import { MemberDocument } from '@/types/member';
import { BaptismDocument, ConfirmationDocument } from '@/types/records';

interface State {
  payload: string | null;
  isLoading: boolean;
}

type DocumentPayload = Partial<
  | AdminDocument
  | AuditDocument
  | BaptismDocument
  | ConfirmationDocument
  | MemberDocument
>;

const initialState = {
  payload: null,
  isLoading: false,
};

export const useApi = () => {
  const [data, setData] = useState<State>(initialState);

  const fetchDelete = useCallback(async (url: string, id: string) => {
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
  }, []);

  const fetchGet = useCallback(
    async (url: string, id?: string, searchParams?: string) => {
      setData(prev => ({
        ...prev,
        isLoading: true,
      }));

      let updatedURL = url;
      if (id) updatedURL += `/${id}`;
      if (searchParams) updatedURL += `?${searchParams}`;

      try {
        const res = await fetch(updatedURL);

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
    []
  );

  const fetchPatch = useCallback(
    async (
      url: string,
      id: string,
      type?: string,
      data?: Record<string, string>
    ) => {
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
    []
  );

  const fetchPost = useCallback(
    async (url: string, data: Record<string, string | DocumentPayload>) => {
      const payloadString = JSON.stringify(data);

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
    []
  );

  return {
    ...data,
    fetchDelete,
    fetchGet,
    fetchPatch,
    fetchPost,
  };
};
