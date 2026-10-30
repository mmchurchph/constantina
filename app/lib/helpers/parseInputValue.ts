export const parseInputValue = (e: React.ChangeEvent<HTMLInputElement>): number | string | undefined => {
  const value = e.target.value;
  if (value === '') return undefined;
  if (e.target.type !== 'number') return value;

  const parsed = parseInt(value);
  if (e.target.min === '' || parsed >= Number(e.target.min)) return parsed;

  // Typed values bypass `min`, so clamp and sync uncontrolled inputs
  e.target.value = e.target.min;
  return Number(e.target.min);
};
