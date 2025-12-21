'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { withAdminCheck } from '@/lib/helpers';

const CreateMemberNoId = () => {
  const router = useRouter();

  useEffect(() => {
    router.push('/create');
  }, [router]);

  return <div>Loading...</div>;
};

export default withAdminCheck(CreateMemberNoId);
