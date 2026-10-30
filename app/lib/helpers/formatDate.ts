const dateFormatter = new Intl.DateTimeFormat('en-US', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
});

export const formatDate = (value?: Date | string | null): string | null => {
  if (!value) return null;

  const date = new Date(value);
  if (isNaN(date.getTime())) return null;

  return dateFormatter.format(date);
};
