export const formatDate = (value: Date | string, short?: boolean): string => {
  const date = value instanceof Date ? value : new Date(value);
  const day = date.getDate().toString().padStart(2, '0');
  const year = date.getFullYear();

  if (short) {
    const monthNum = (date.getMonth() + 1).toString().padStart(2, '0');
    return `${monthNum}-${day}-${year}`;
  }

  return `${date.toLocaleString('default', { month: 'long' })} ${day}, ${year}`;
};
