import { model, models, Schema } from 'mongoose';

import { COLLECTION_NAMES } from '@/lib/env';
import { AuditDocument } from '@/types/audit';

const AuditSchema = new Schema<AuditDocument>(
  {
    adminId: { type: String, required: true },
    adminName: { type: String, required: true },
    location: { type: String, required: true },
    action: { type: String, required: true },
    expiresAt: { type: Date, index: { expires: 0 } },
  },
  { collection: COLLECTION_NAMES.LOGS, timestamps: true, versionKey: false }
);

export const AuditModel =
  models.Audit || model<AuditDocument>('Audit', AuditSchema);
