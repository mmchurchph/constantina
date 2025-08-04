// utils/withAdminCheck.tsx
'use client';

import { useData } from '@/hooks';
import { redirect } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ComponentType, FC } from 'react';

export const withAdminCheck = <P extends object>(
  WrappedComponent: ComponentType<P>
): FC<P> => {
  const ProtectedComponent: FC<P> = props => {
    const { admin, updateStateAdmin } = useData();

    const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
    const [isInitialized, setIsInitialized] = useState<boolean>(false);

    useEffect(() => {
      if (isInitialized) return;
      setIsInitialized(true);

      if (admin) return setIsAuthorized(true);

      const savedAdmin = sessionStorage.getItem('constantina-admin');

      if (!savedAdmin) {
        redirect('/');
      } else {
        updateStateAdmin(admin);
        setIsAuthorized(true);
      }
    }, [admin, isInitialized, updateStateAdmin]);

    if (!isInitialized) return <div>Loading... </div>;
    if (!isAuthorized) return redirect('/');

    return <WrappedComponent {...props} />;
  };

  ProtectedComponent.displayName = `withAdminCheck(${
    WrappedComponent.displayName || WrappedComponent.name || 'Component'
  })`;

  return ProtectedComponent;
};
