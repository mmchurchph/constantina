import { Document } from 'mongoose';

import { RecordStatus, RecordType } from '@/enums/records';
import { MemberDocument } from '@/types/member';
import { OfficiantDocument } from '@/types/officiant';

interface RecordDocument extends Document {
  recordId: string;
  officiantId: string;
  recordDate: Date;
  recordBook?: number;
  recordBookPage?: number;
  recordBookLine?: number;
  status: RecordStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface BaptismDocument extends RecordDocument {
  memberId: string;
  godparents: string[];
}

export interface ConfirmationDocument extends RecordDocument {
  memberId: string;
  godparents: string[];
}

export interface RecordProps {
  type: RecordType;
  member: MemberDocument;
  record: BaptismDocument | ConfirmationDocument | null;
  officiant: OfficiantDocument | null;
}
