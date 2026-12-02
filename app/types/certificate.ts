import { Member, MemberRecord, MemberRecordType } from '@mmchurchph/core';

/** Props for {@link Certificate}: what a record's certificate shows. */
export interface CertificateProps {
  member: Member;
  minister: string;
  record: MemberRecord;
  type: MemberRecordType;
  officiant: string;
  purpose?: string;
}
