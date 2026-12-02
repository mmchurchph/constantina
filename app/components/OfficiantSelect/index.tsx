import { formatPersonNameLastFirst, Officiant } from '@mmchurchph/core';

interface OfficiantSelectProps {
  includeId?: string;
  officiants: Officiant[];
  selected: string;
  setOfficiant: (value: string) => void;
}

/**
 * A select of active officiants, plus `includeId` (a record's current
 * officiant) even if they've since been deactivated.
 */
export const OfficiantSelect = ({
  includeId,
  officiants,
  selected,
  setOfficiant,
}: OfficiantSelectProps) => {
  // Sorted by the name as shown, "Last, First", like tancing sorts by its shown
  // name
  const options = officiants
    .filter(o => o.is_active || o.officiant_id === includeId)
    .map(officiant => ({
      id: officiant.officiant_id,
      name: formatPersonNameLastFirst(officiant),
    }))
    .sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
    );

  return (
    <select value={selected} onChange={e => setOfficiant(e.target.value)}>
      {options.map(({ id, name }) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </select>
  );
};
