import { CalendarDateParts } from '@mmchurchph/core';

/** Today's date in the browser, split into parts for a date picker default. */
export const getTodayParts = (): CalendarDateParts => {
  const today = new Date();

  return {
    year: today.getFullYear(),
    month: today.getMonth() + 1,
    day: today.getDate(),
  };
};
