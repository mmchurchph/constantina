import type { Officiant } from '@mmchurchph/types';

import { formatOfficiantNameLastFirst } from '@/lib/helpers';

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
      {[...officiants].sort((a, b) => a.last_name.localeCompare(b.last_name)).map(officiant => (
        <option key={officiant.officiant_id} value={officiant.officiant_id}>
          {formatOfficiantNameLastFirst(officiant)}
        </option>
      ))}
    </select>
  );
};
