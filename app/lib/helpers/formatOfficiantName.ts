import { OfficiantDocument } from '@/types/officiant';

/**
 * Formats an officiant's full name including optional middle name.
 *
 * @param officiant - The officiant document.
 * @returns The full name string.
 */
export const formatOfficiantName = (officiant: OfficiantDocument): string => {
  return `${officiant.firstName}${
    officiant.middleName ? ` ${officiant.middleName}` : ''
  } ${officiant.lastName}`;
};
