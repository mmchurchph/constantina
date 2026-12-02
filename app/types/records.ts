import { Member, MemberRecord, MemberRecordType } from '@mmchurchph/core';

/** Props for {@link Record}: one record section on a member's page. */
export interface RecordProps {
  isPendingDelete?: boolean;
  isReadOnly?: boolean;
  type: MemberRecordType;
  member: Member;
  minister: string;
  record: MemberRecord | null;
  officiant: string | null;
}
