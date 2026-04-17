import type { Officiant } from '@mmchurchph/types';

interface OfficiantSelectProps {
  officiants: Officiant[];
  selected: string;
  setOfficiant: (value: string) => void;
}

export const OfficiantSelect = ({
  officiants,
  selected,
  setOfficiant,
}: OfficiantSelectProps) => {
  return (
    <select value={selected} onChange={e => setOfficiant(e.target.value)}>
      {officiants.map((officiant, index) => (
        <option key={index} value={officiant.officiant_id}>
          {officiant.last_name}, {officiant.first_name} {officiant.middle_name}
        </option>
      ))}
    </select>
  );
};
