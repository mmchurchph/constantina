import {
  Member,
  MemberRecord,
  MemberRecordType,
  Officiant,
} from '@mmchurchph/core';

/** Props for {@link Record}: one record section on a member's page. */
export interface RecordProps {
  isPendingDelete?: boolean;
  isReadOnly?: boolean;
  type: MemberRecordType;
  member: Member;
  minister?: Officiant;
  record: MemberRecord | null;
  officiant?: Officiant;
}
