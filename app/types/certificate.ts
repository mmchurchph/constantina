import { RecordType } from '@/enums/records';
import { MemberDocument } from '@/types/member';
import { BaptismDocument, ConfirmationDocument } from '@/types/records';

export interface CertificateProps {
  member: MemberDocument;
  minister: string;
  record: BaptismDocument | ConfirmationDocument;
  type: RecordType;
  officiant: string;
  purpose?: string;
}
