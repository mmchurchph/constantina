import { MemberSuffix } from '@/constants/member';

interface SuffixSelectProps {
  suffix: MemberSuffix;
  setSuffix: (value: MemberSuffix) => void;
}

export const SuffixSelect = ({ suffix, setSuffix }: SuffixSelectProps) => {
  return (
    <select
      value={suffix}
      onChange={e => setSuffix(e.target.value as MemberSuffix)}>
      {Object.entries(MemberSuffix).map(([key, value]) => (
        <option key={key} value={value}>
          {value}
        </option>
      ))}
    </select>
  );
};
