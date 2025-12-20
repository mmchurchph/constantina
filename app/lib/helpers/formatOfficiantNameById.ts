import { OfficiantDocument } from '@/types/officiant';

export const formatOfficiantNameById = (
  officiants: OfficiantDocument[],
  officiantId: string
): string => {
  const officiant = officiants.find(o => o.officiantId === officiantId);
  return officiant
    ? `${officiant.firstName}${
        officiant.middleName ? ` ${officiant.middleName}` : ''
      } ${officiant.lastName}`
    : '';
};
