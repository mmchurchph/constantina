import styles from './DateSelect.module.scss';

interface DateSelectProps {
  date: { month: number; day: number; year: number };
  setDate: (type: 'month' | 'day' | 'year', value: number) => void;
  startYear?: number;
}

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const defaultYear = 1955;

const days = Array.from({ length: 31 }, (_, i) => i + 1);

const getYears = (start: number, end: number) => {
  return Array.from({ length: end - start + 1 }, (_, i) => end - i);
};

/**
 * Month, day and year selects for a calendar date. Years run from `startYear`
 * to this year.
 */
export const DateSelect = ({
  date,
  setDate,
  startYear = defaultYear,
}: DateSelectProps) => {
  const years = getYears(startYear, new Date().getFullYear());

  return (
    <div className={styles.date}>
      <select
        value={date.month}
        onChange={e => setDate('month', parseInt(e.target.value, 10))}>
        {months.map((month, index) => (
          <option key={index} value={index + 1}>
            {month}
          </option>
        ))}
      </select>
      <select
        value={date.day}
        onChange={e => setDate('day', parseInt(e.target.value, 10))}>
        {days.map(day => (
          <option key={day} value={day}>
            {day}
          </option>
        ))}
      </select>
      <select
        value={date.year}
        onChange={e => setDate('year', parseInt(e.target.value, 10))}>
        {years.map(year => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
    </div>
  );
};
