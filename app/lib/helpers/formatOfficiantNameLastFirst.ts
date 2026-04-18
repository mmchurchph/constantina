import type { Officiant } from '@mmchurchph/types';

export const formatOfficiantNameLastFirst = (officiant: Officiant): string => {
  const middle = officiant.middle_name ? ` ${officiant.middle_name}` : '';
  return `${officiant.last_name}, ${officiant.first_name}${middle}`;
};
