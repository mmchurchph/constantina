import { Document } from 'mongoose';
import { RecordStatus } from '@/enums/records';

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
