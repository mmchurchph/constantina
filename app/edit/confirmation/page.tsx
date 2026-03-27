'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { Loading } from '@/components/Loading';
import { withAdminCheck } from '@/lib/helpers';

const EditConfirmationNoId = () => {
  const router = useRouter();

  useEffect(() => {
    router.push('/');
  }, [router]);

  return <Loading />;
};

export default withAdminCheck(EditConfirmationNoId);
