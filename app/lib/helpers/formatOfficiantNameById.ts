import type { Officiant } from '@mmchurchph/types';

import { formatOfficiantName } from './formatOfficiantName';

export const formatOfficiantNameById = (
  officiants: Officiant[],
  officiantId: string
): string => {
  const officiant = officiants.find(o => o.officiant_id === officiantId);
  return officiant ? formatOfficiantName(officiant) : '';
};
