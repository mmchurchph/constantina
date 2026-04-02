import { model, models, Schema } from 'mongoose';

import { COLLECTION_NAMES } from '@/lib/env';
import { OfficiantDocument } from '@/types/officiant';

const OfficiantSchema = new Schema<OfficiantDocument>(
  {
    officiantId: { type: String, required: true, unique: true },
    title: { type: String },
    firstName: { type: String, required: true },
    middleName: { type: String },
    lastName: { type: String, required: true },
    isActive: { type: Boolean },
  },
  { collection: COLLECTION_NAMES.OFFICIANTS, timestamps: true, versionKey: false }
);

export const OfficiantModel =
  models.Officiant || model<OfficiantDocument>('Officiant', OfficiantSchema);
