import { OfficiantDocument } from '@/types/officiant';

interface OfficiantSelectProps {
  officiants: OfficiantDocument[];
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
        <option key={index} value={officiant.officiantId}>
          {officiant.lastName}, {officiant.firstName} {officiant.middleName}
        </option>
      ))}
    </select>
  );
};
