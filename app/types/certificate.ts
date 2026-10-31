import type { Member } from '@mmchurchph/types';

import { RecordType } from '@/constants/records';
import { BaptismDocument, ConfirmationDocument } from '@/types/records';

export interface CertificateProps {
  member: Member;
  minister: string;
  record: BaptismDocument | ConfirmationDocument;
  type: RecordType;
  officiant: string;
  purpose?: string;
}
