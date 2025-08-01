import { RecordType } from '@/enums/records';
import { MemberDocument } from '@/types/member';
import { OfficiantDocument } from '@/types/officiant';
import { BaptismDocument, ConfirmationDocument } from '@/types/records';

export interface CertificateProps {
  member: MemberDocument;
  record: BaptismDocument | ConfirmationDocument;
  type: RecordType;
  officiant: OfficiantDocument;
  purpose?: string;
}
