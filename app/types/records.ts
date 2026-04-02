import { Document } from 'mongoose';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pages: number;
}

import { RecordStatus, RecordType } from '@/enums/records';
import { MemberDocument } from '@/types/member';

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
  minister: string;
  record: BaptismDocument | ConfirmationDocument | null;
  officiant: string | null;
}
