import type { Officiant } from '@mmchurchph/types';

export const formatOfficiantNameById = (
  officiants: Officiant[],
  officiantId: string
): string => {
  const officiant = officiants.find(o => o.officiant_id === officiantId);
  return officiant
    ? `${officiant.first_name}${
        officiant.middle_name ? ` ${officiant.middle_name}` : ''
      } ${officiant.last_name}`
    : '';
};
