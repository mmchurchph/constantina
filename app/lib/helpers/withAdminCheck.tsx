'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ComponentType, FC } from 'react';

import { useData } from '@/hooks';

export const withAdminCheck = <P extends object>(
  WrappedComponent: ComponentType<P>
): FC<P> => {
  const ProtectedComponent: FC<P> = props => {
    const router = useRouter();

    const { admin, updateStateAdmin } = useData();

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
      } else {
        updateStateAdmin(admin);
        setIsAuthorized(true);
      }
    }, [admin, isInitialized, router, updateStateAdmin]);

    if (!isInitialized) return <div>Loading... </div>;

    if (!isAuthorized) {
      return <div>Loading... </div>;
    }

    return <WrappedComponent {...props} />;
  };

  ProtectedComponent.displayName = `withAdminCheck(${
    WrappedComponent.displayName || WrappedComponent.name || 'Component'
  })`;

  return ProtectedComponent;
};
