export const parseInputValue = (e: React.ChangeEvent<HTMLInputElement>): number | string | undefined => {
  const value = e.target.value;
  if (value === '') return undefined;
  return e.target.type === 'number' ? parseInt(value) : value;
};
