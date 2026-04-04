import { MemberDocument } from '@mmchurchph/models';

/**
 * Formats a member's full name including optional middle name and suffix.
 *
 * @param member - The member document.
 * @returns The full name string.
 */
export const formatMemberName = (member: MemberDocument): string => {
  return `${member.first_name}${
    member.middle_name ? ` ${member.middle_name}` : ''
  } ${member.last_name}${member.suffix ? ` ${member.suffix}` : ''}`;
};
