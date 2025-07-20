import { RecordStatus } from '@/enums/records';

export const RECORDS_SCHEMA = {
  recordId: { type: String, required: true, unique: true },
  officiantId: { type: String, required: true },
  recordDate: { type: Date, required: true },
  recordBook: { type: Number },
  recordBookPage: { type: Number },
  recordBookLine: { type: Number },
  status: { type: String, enum: Object.values(RecordStatus) },
  createdAt: { type: Date },
  updatedAt: { type: Date },
};
