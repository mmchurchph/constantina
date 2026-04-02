import { MemberDocument } from '@/types/member';

/**
 * Formats a member's full name including optional middle name and suffix.
 *
 * @param member - The member document.
 * @returns The full name string.
 */
export const formatMemberName = (member: MemberDocument): string => {
  return `${member.firstName}${
    member.middleName ? ` ${member.middleName}` : ''
  } ${member.lastName}${member.suffix ? ` ${member.suffix}` : ''}`;
};
