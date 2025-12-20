import { MemberDocument } from '@/types/member';

export const formatMemberName = (member: MemberDocument): string => {
  return `${member.firstName}${
    member.middleName ? ` ${member.middleName}` : ''
  } ${member.lastName}${member.suffix ? ` ${member.suffix}` : ''}`;
};
