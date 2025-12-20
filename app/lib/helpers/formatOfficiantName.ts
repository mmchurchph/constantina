import { OfficiantDocument } from '@/types/officiant';

export const formatOfficiantName = (officiant: OfficiantDocument): string => {
  return `${officiant.firstName}${
    officiant.middleName ? ` ${officiant.middleName}` : ''
  } ${officiant.lastName}`;
};
