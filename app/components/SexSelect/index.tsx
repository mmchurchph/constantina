import { MemberSex } from '@/constants/member';

interface SexSelectProps {
  sex: MemberSex;
  setSex: (value: MemberSex) => void;
}

export const SexSelect = ({ sex, setSex }: SexSelectProps) => {
  return (
    <select value={sex} onChange={e => setSex(e.target.value as MemberSex)}>
      {Object.entries(MemberSex).map(([key, value]) => (
        <option key={key} value={value}>
          {value}
        </option>
      ))}
    </select>
  );
};
