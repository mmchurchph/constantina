import mongoose, { model, Schema } from 'mongoose';

import { AuditDocument } from '@/types/audit';
import { getCollectionENV } from '@/lib/env';

const { MONGODB_COLLECTION_LOGS } = getCollectionENV();

const AuditSchema = new Schema<AuditDocument>(
  {
    adminId: { type: String, required: true, unique: true },
    adminName: { type: String, required: true },
    action: { type: String },
    createdAt: { type: Date },
    expiresAt: { type: Date },
  },
  { collection: MONGODB_COLLECTION_LOGS, versionKey: false }
);

export const AuditModel =
  mongoose.models.Audit || model<AuditDocument>('Audit', AuditSchema);
