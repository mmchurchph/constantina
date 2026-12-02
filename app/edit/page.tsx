'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { Loading } from '@/components/Loading';
import { withAdminCheck } from '@/lib/helpers';

/** Sends a visit to `/edit` without a target back to the home page. */
const EditNoId = () => {
  const router = useRouter();

  useEffect(() => {
    router.push('/');
  }, [router]);

  return <Loading />;
};

export default withAdminCheck(EditNoId);
