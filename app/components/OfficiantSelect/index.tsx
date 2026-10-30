import type { Officiant } from '@mmchurchph/types';

import { formatOfficiantNameLastFirst } from '@/lib/helpers';

interface OfficiantSelectProps {
  includeId?: string;
  officiants: Officiant[];
  selected: string;
  setOfficiant: (value: string) => void;
}

export const OfficiantSelect = ({
  includeId,
  officiants,
  selected,
  setOfficiant,
}: OfficiantSelectProps) => {
  const options = officiants.filter(
    o => o.is_active || o.officiant_id === includeId,
  );

  return (
    <select value={selected} onChange={e => setOfficiant(e.target.value)}>
      {options.sort((a, b) => a.last_name.localeCompare(b.last_name)).map(officiant => (
        <option key={officiant.officiant_id} value={officiant.officiant_id}>
          {formatOfficiantNameLastFirst(officiant)}
        </option>
      ))}
    </select>
  );
};
