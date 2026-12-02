'use client';

import { useRouter } from 'next/navigation';

import { useEffect, useState } from 'react';
import type { ComponentType, FC } from 'react';

import { Admin, Officiant } from '@mmchurchph/core';

import { Loading } from '@/components/Loading';
import { API_URLS } from '@/constants/api';
import { useData, useFetch } from '@/hooks';

/**
 * Wraps a page so it only renders for a signed-in admin, loading the admin
 * from the session if needed. Redirects to the home page, which asks for a
 * code, when there's no session. Also loads the officiants.
 */
export const withAdminCheck = <P extends object>(
  WrappedComponent: ComponentType<P>,
): FC<P> => {
  const ProtectedComponent: FC<P> = props => {
    const router = useRouter();

    const { admin, officiants, updateStateAdmin, updateStateOfficiants } =
      useData();

    const { fetchGet } = useFetch();

    const [isAuthorized, setIsAuthorized] = useState<boolean>(false);

    useEffect(() => {
      const getSessionAdmin = async () => {
        const result = await fetchGet<Admin | null>(API_URLS.SESSION);

        return result.ok ? result.data : null;
      };

      const authorize = async () => {
        const resolvedAdmin = admin ?? (await getSessionAdmin());

        if (!resolvedAdmin) {
          router.push('/');
          return;
        }

        if (!admin) updateStateAdmin(resolvedAdmin);
        setIsAuthorized(true);

        if (officiants.length === 0) {
          const result = await fetchGet<Officiant[]>(API_URLS.OFFICIANTS);

          // Without officiants, names show blank rather than block the page
          if (result.ok) updateStateOfficiants(result.data);
        }
      };

      authorize();
      // Runs once on mount: re-running on dependency changes would loop
      // redirects and fetches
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
