'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { Loading } from '@/components/Loading';
import { withAdminCheck } from '@/lib/helpers';

/** Sends a visit without a member id back to the home page. */
const EditMemberNoId = () => {
  const router = useRouter();

  useEffect(() => {
    router.push('/');
  }, [router]);

  return <Loading />;
};

export default withAdminCheck(EditMemberNoId);
