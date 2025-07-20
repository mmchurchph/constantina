import mongoose, { model, Schema } from 'mongoose';

import { RECORDS_SCHEMA } from '@/constants/records';
import { getCollectionENV } from '@/lib/env';
import { BaptismDocument } from '@/types/records';

const { MONGODB_COLLECTION_BAPTISM } = getCollectionENV();

const BaptismSchema = new Schema<BaptismDocument>(
  {
    ...RECORDS_SCHEMA,
    memberId: { type: String, required: true },
    godparents: { type: [String] },
  },
  { collection: MONGODB_COLLECTION_BAPTISM, versionKey: false }
);

export const BaptismModel =
  mongoose.models.Baptism || model<BaptismDocument>('Baptism', BaptismSchema);
