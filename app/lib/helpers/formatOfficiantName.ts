import type { Officiant } from '@mmchurchph/types';

export const formatOfficiantName = (officiant: Officiant): string => {
  return `${officiant.first_name}${
    officiant.middle_name ? ` ${officiant.middle_name}` : ''
  } ${officiant.last_name}`;
};
