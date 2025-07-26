import styles from './DateSelect.module.scss';

interface DateSelectProps {
  date: { month: number; day: number; year: number };
  setDate: (type: string, value: number) => void;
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

const startYear = 1955;
const currentYear = new Date().getFullYear();

const years = Array.from(
  { length: currentYear - startYear + 1 },
  (_, i) => currentYear - i
);

const days = Array.from({ length: 31 }, (_, i) => i + 1);

export const DateSelect = ({ date, setDate }: DateSelectProps) => {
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
