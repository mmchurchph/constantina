import mongoose, { model, Schema } from 'mongoose';

import { getCollectionENV } from '@/lib/env';
import { AuditDocument } from '@/types/audit';

const { MONGODB_COLLECTION_LOGS } = getCollectionENV();

const AuditSchema = new Schema<AuditDocument>(
  {
    adminId: { type: String, required: true },
    adminName: { type: String, required: true },
    location: { type: String, required: true },
    action: { type: String, required: true },
    createdAt: { type: Date },
    expiresAt: { type: Date, index: { expires: 0 } },
  },
  { collection: MONGODB_COLLECTION_LOGS, versionKey: false }
);

export const AuditModel =
  mongoose.models.Audit || model<AuditDocument>('Audit', AuditSchema);
