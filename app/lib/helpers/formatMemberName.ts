import type { Member } from '@mmchurchph/types';

export const formatMemberName = (member: Member): string => {
  return `${member.first_name}${
    member.middle_name ? ` ${member.middle_name}` : ''
  } ${member.last_name}${member.suffix ? ` ${member.suffix}` : ''}`;
};
