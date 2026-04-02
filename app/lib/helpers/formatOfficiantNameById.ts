import { OfficiantDocument } from '@/types/officiant';

/**
 * Looks up an officiant by ID and returns their formatted full name.
 *
 * @param officiants - The list of officiant documents to search.
 * @param officiantId - The UUID of the officiant to find.
 * @returns The full name string, or an empty string if not found.
 */
export const formatOfficiantNameById = (
  officiants: OfficiantDocument[],
  officiantId: string
): string => {
  const officiant = officiants.find(o => o.officiantId === officiantId);
  return officiant
    ? `${officiant.firstName}${
        officiant.middleName ? ` ${officiant.middleName}` : ''
      } ${officiant.lastName}`
    : '';
};
