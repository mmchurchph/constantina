import { MemberDocument } from '@mmchurchph/models';
import { RecordType } from '@/enums/records';
import { BaptismDocument, ConfirmationDocument } from '@/types/records';

export interface CertificateProps {
  member: MemberDocument;
  minister: string;
  record: BaptismDocument | ConfirmationDocument;
  type: RecordType;
  officiant: string;
  purpose?: string;
}
