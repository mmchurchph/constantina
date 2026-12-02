'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { Loading } from '@/components/Loading';
import { withAdminCheck } from '@/lib/helpers';

/** Sends a visit without a registry number back to `/create` to enter one. */
const CreateMemberNoId = () => {
  const router = useRouter();

  useEffect(() => {
    router.push('/create');
  }, [router]);

  return <Loading />;
};

export default withAdminCheck(CreateMemberNoId);
