import { model, models, Schema } from 'mongoose';

import { ConfigDocument } from '@/types/config';
import { getCollectionENV } from '@/lib/env';

const { MONGODB_COLLECTION_CONFIGS } = getCollectionENV();

const ConfigSchema = new Schema<ConfigDocument>(
  {
    key: { type: String, required: true, unique: true },
    value: { type: String, required: true },
    createdAt: { type: Date },
    updatedAt: { type: Date },
  },
  { collection: MONGODB_COLLECTION_CONFIGS, versionKey: false },
);

export const ConfigModel =
  models.Config || model<ConfigDocument>('Config', ConfigSchema);
