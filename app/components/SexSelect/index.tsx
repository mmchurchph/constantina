import { MemberSex } from '@mmchurchph/core';

interface SexSelectProps {
  sex: MemberSex;
  setSex: (value: MemberSex) => void;
}

/** A select for a member's sex. */
export const SexSelect = ({ sex, setSex }: SexSelectProps) => {
  return (
    <select value={sex} onChange={e => setSex(e.target.value as MemberSex)}>
      {Object.values(MemberSex).map(value => (
        <option key={value} value={value}>
          {value}
        </option>
      ))}
    </select>
  );
};
