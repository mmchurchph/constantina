import { model, models, Schema } from 'mongoose';

import { RECORDS_SCHEMA } from '@/constants/records';
import { COLLECTION_NAMES } from '@/lib/env';
import { BaptismDocument } from '@/types/records';

const BaptismSchema = new Schema<BaptismDocument>(
  {
    ...RECORDS_SCHEMA,
    memberId: { type: String, required: true },
    godparents: { type: [String] },
  },
  { collection: COLLECTION_NAMES.BAPTISM, timestamps: true, versionKey: false }
);

export const BaptismModel =
  models.Baptism || model<BaptismDocument>('Baptism', BaptismSchema);
