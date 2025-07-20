import mongoose, { model, Schema } from 'mongoose';

import { RECORDS_SCHEMA } from '@/constants/records';
import { getCollectionENV } from '@/lib/env';
import { ConfirmationDocument } from '@/types/records';

const { MONGODB_COLLECTION_CONFIRMATION } = getCollectionENV();

const ConfirmationSchema = new Schema<ConfirmationDocument>(
  {
    ...RECORDS_SCHEMA,
    memberId: { type: String, required: true },
    godparents: { type: [String] },
  },
  { collection: MONGODB_COLLECTION_CONFIRMATION, versionKey: false }
);

export const ConfirmationModel =
  mongoose.models.Confirmation ||
  model<ConfirmationDocument>('Confirmation', ConfirmationSchema);
