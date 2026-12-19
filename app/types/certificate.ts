import {
  Member,
  MemberRecord,
  MemberRecordType,
  Officiant,
} from '@mmchurchph/core';

/** Props for {@link Certificate}: what a record's certificate shows. */
export interface CertificateProps {
  member: Member;
  minister?: Officiant;
  record: MemberRecord;
  type: MemberRecordType;
  officiant: Officiant;
  purpose?: string;
}
