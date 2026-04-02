/**
 * Formats a date into a human-readable string.
 *
 * @param value - The date to format.
 * @param short - If `true`, returns `MM-DD-YYYY` (e.g. `08-17-2025`). Defaults to the long form `Month DD, YYYY` (e.g. `August 17, 2025`).
 * @returns The formatted date string.
 */
export const formatDate = (value: Date, short?: boolean): string => {
  const date = new Date(value);
  const day = date.getDate().toString().padStart(2, '0');
  const month = date.toLocaleString('default', { month: 'long' });
  const year = date.getFullYear();

  const monthNum = (date.getMonth() + 1).toString().padStart(2, '0');

  if (short) return `${monthNum}-${day}-${year}`;

  return `${month} ${day}, ${year}`;
};
