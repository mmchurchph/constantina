import mongoose, { model, Schema } from 'mongoose';

import { AdminDocument } from '@/types/admin';
import { getCollectionENV } from '@/lib/env';

const { MONGODB_COLLECTION_ADMINS } = getCollectionENV();

const AdminSchema = new Schema<AdminDocument>(
  {
    adminId: { type: String, required: true, unique: true },
    code: { type: String, required: true },
    name: { type: String, required: true },
    lastLoginAt: { type: Date },
    createdAt: { type: Date },
    updatedAt: { type: Date },
  },
  { collection: MONGODB_COLLECTION_ADMINS, versionKey: false }
);

export const AdminModel =
  mongoose.models.Admin || model<AdminDocument>('Admin', AdminSchema);
