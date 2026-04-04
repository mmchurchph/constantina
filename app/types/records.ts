import { Document } from 'mongoose';
import { MemberDocument } from '@mmchurchph/models';
import { RecordStatus, RecordType } from '@/enums/records';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pages: number;
}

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
