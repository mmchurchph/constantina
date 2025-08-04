'use client';

import { redirect } from 'next/navigation';
import { withAdminCheck } from '@/lib/helpers';

const CreateMemberNoId = () => {
  return redirect('/create');
};

export default withAdminCheck(CreateMemberNoId);
