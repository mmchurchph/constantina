'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ComponentType, FC } from 'react';

import { Loading } from '@/components/Loading';
import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';
import { OfficiantDocument } from '@/types/officiant';
import { ConfigDocument } from '@/types/config';

export const withAdminCheck = <P extends object>(
  WrappedComponent: ComponentType<P>,
): FC<P> => {
  const ProtectedComponent: FC<P> = props => {
    const router = useRouter();

    const {
      admin,
      configs,
      officiants,
      updateStateAdmin,
      updateStateConfigs,
      updateStateOfficiants,
    } = useData();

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

      const getConfigList = async () => {
        const configList = await fetchGetList<ConfigDocument>(API_URLS.CONFIGS);
        updateStateConfigs(configList);
      };

      if (!configs || configs.length === 0) {
        getConfigList();
      }

      const getOfficiantList = async () => {
        const officiantList = await fetchGetList<OfficiantDocument>(
          API_URLS.OFFICIANTS,
        );

        updateStateOfficiants(officiantList);
      };

      if (!officiants || officiants.length === 0) {
        getOfficiantList();
      }
    }, [
      admin,
      configs,
      fetchGetList,
      isInitialized,
      officiants,
      router,
      updateStateAdmin,
      updateStateConfigs,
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
