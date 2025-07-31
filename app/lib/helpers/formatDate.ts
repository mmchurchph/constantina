export const formatDate = (value: Date, short?: boolean): string => {
  const date = new Date(value);
  const day = date.getDate().toString().padStart(2, '0');
  const month = date.toLocaleString('default', { month: 'long' });
  const year = date.getFullYear();

  if (short) return `${date.getMonth() + 1}-${day}-${year}`;

  return `${month} ${day}, ${year}`;
};
