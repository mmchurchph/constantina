'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ComponentType, FC } from 'react';

import { Loading } from '@/components/Loading';
import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';
import { OfficiantDocument } from '@/types/officiant';

export const withAdminCheck = <P extends object>(
  WrappedComponent: ComponentType<P>
): FC<P> => {
  const ProtectedComponent: FC<P> = props => {
    const router = useRouter();

    const { admin, officiants, updateStateAdmin, updateStateOfficiants } =
      useData();

    const { fetchGetList } = useFetch();

    const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
    const [isInitialized, setIsInitialized] = useState<boolean>(false);

    useEffect(() => {
      if (isInitialized) return;
      setIsInitialized(true);

      if (admin) return setIsAuthorized(true);

      const savedAdmin = sessionStorage.getItem('constantina-admin');

      if (!savedAdmin) {
        router.push('/');
        return;
      }

      updateStateAdmin(JSON.parse(savedAdmin));
      setIsAuthorized(true);

      const getOfficiantList = async () => {
        const officiants = await fetchGetList<OfficiantDocument>(
          API_URLS.OFFICIANTS
        );

        updateStateOfficiants(officiants);
      };

      if (!officiants || officiants.length === 0) {
        getOfficiantList();
      }
    }, [
      admin,
      fetchGetList,
      isInitialized,
      officiants,
      router,
      updateStateAdmin,
      updateStateOfficiants,
    ]);

    if (!isInitialized) return <Loading />;

    if (!isAuthorized) {
      return <Loading />;
    }

    return <WrappedComponent {...props} />;
  };

  ProtectedComponent.displayName = `withAdminCheck(${
    WrappedComponent.displayName || WrappedComponent.name || 'Component'
  })`;

  return ProtectedComponent;
};
