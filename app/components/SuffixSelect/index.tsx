import { NameSuffix } from '@mmchurchph/core';

interface SuffixSelectProps {
  suffix?: NameSuffix;
  setSuffix: (value?: NameSuffix) => void;
}

/** A select for a name suffix. "None" leaves the suffix out. */
export const SuffixSelect = ({ suffix, setSuffix }: SuffixSelectProps) => {
  return (
    <select
      value={suffix ?? ''}
      onChange={e => setSuffix((e.target.value as NameSuffix) || undefined)}>
      <option value="">None</option>
      {Object.values(NameSuffix).map(value => (
        <option key={value} value={value}>
          {value}
        </option>
      ))}
    </select>
  );
};
