export const preventNonDigitKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
  // Multi-character keys are controls (Backspace, ArrowLeft, Tab, etc.)
  if (e.key.length > 1 || e.metaKey || e.ctrlKey) return;
  if (!/\d/.test(e.key)) e.preventDefault();
};
