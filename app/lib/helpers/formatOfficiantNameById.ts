import { formatPersonName, Officiant } from '@mmchurchph/core';

/**
 * Formats the name of the officiant with the given id, as "First Middle Last
 * Suffix". Returns an empty string when no officiant has that id.
 */
export const formatOfficiantNameById = (
  officiants: Officiant[],
  officiantId: string,
): string =>
  formatPersonName(
    officiants.find(officiant => officiant.officiant_id === officiantId),
  );
