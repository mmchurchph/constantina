import { model, models, Schema } from 'mongoose';

import { RECORDS_SCHEMA } from '@/constants/records';
import { COLLECTION_NAMES } from '@/lib/env';
import { ConfirmationDocument } from '@/types/records';

const ConfirmationSchema = new Schema<ConfirmationDocument>(
  {
    ...RECORDS_SCHEMA,
    memberId: { type: String, required: true },
    godparents: { type: [String] },
  },
  { collection: COLLECTION_NAMES.CONFIRMATION, timestamps: true, versionKey: false }
);

export const ConfirmationModel =
  models.Confirmation ||
  model<ConfirmationDocument>('Confirmation', ConfirmationSchema);
