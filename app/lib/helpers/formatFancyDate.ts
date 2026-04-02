/**
 * Formats a date into an ordinal long-form string.
 *
 * @param value - The date to format.
 * @returns The formatted date string (e.g. `17th day of August 2025`).
 */
export const formatFancyDate = (value: Date): string => {
  const date = new Date(value);
  const day = date.getDate();
  const month = date.toLocaleString('default', { month: 'long' });
  const year = date.getFullYear();

  const getOrdinal = (n: number) => {
    if (n >= 11 && n <= 13) return 'th';
    switch (n % 10) {
      case 1:
        return 'st';
      case 2:
        return 'nd';
      case 3:
        return 'rd';
      default:
        return 'th';
    }
  };

  const ordinal = getOrdinal(day);
  return `${day}${ordinal} day of ${month} ${year}`;
};
