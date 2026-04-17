'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ComponentType, FC } from 'react';

import { Loading } from '@/components/Loading';
import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';
import { getAdminSession } from '@/lib/adminSession';
import { ConfigDocument } from '@/types/config';
import type { Officiant } from '@mmchurchph/types';

/**
 * Higher-order component that guards a page behind admin authentication.
 *
 * On mount, checks context for an existing admin session, then falls back to
 * `sessionStorage`. If no session is found the user is redirected to `/`.
 * Also lazily fetches `configs` and `officiants` into context if not already loaded.
 *
 * @param WrappedComponent - The page component to protect.
 * @returns A wrapped component that renders a `Loading` state until authorization is confirmed.
 */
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

    useEffect(() => {
      const resolvedAdmin = admin ?? getAdminSession();

      if (!resolvedAdmin) {
        router.push('/');
        return;
      }

      if (!admin) updateStateAdmin(resolvedAdmin);
      setIsAuthorized(true);

      if (configs.length === 0) {
        fetchGetList<ConfigDocument>(API_URLS.CONFIGS).then(updateStateConfigs);
      }

      if (officiants.length === 0) {
        fetchGetList<Officiant>(API_URLS.OFFICIANTS).then(updateStateOfficiants);
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!isAuthorized) return <Loading />;

    return <WrappedComponent {...props} />;
  };

  ProtectedComponent.displayName = `withAdminCheck(${
    WrappedComponent.displayName || WrappedComponent.name || 'Component'
  })`;

  return ProtectedComponent;
};
