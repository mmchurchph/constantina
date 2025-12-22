'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { Loading } from '@/components/Loading';
import { withAdminCheck } from '@/lib/helpers';

const CreateMemberNoId = () => {
  const router = useRouter();

  useEffect(() => {
    router.push('/create');
  }, [router]);

  return <Loading />;
};

export default withAdminCheck(CreateMemberNoId);
