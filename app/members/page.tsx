'use client';

import { withAdminCheck } from '@/lib/helpers';

/** An empty placeholder: members are found through `/search`. */
const Members = () => {
  return null;
};

export default withAdminCheck(Members);
