import { model, models, Schema } from 'mongoose';

import { COLLECTION_NAMES } from '@/lib/env';
import { AdminDocument } from '@/types/admin';

const AdminSchema = new Schema<AdminDocument>(
  {
    adminId: { type: String, required: true, unique: true },
    code: { type: String, required: true },
    name: { type: String, required: true },
    lastLoginAt: { type: Date },
  },
  { collection: COLLECTION_NAMES.ADMINS, timestamps: true, versionKey: false }
);

export const AdminModel =
  models.Admin || model<AdminDocument>('Admin', AdminSchema);
