import { model, models, Schema } from 'mongoose';

import { ConfigDocument } from '@/types/config';

const ConfigSchema = new Schema<ConfigDocument>(
  {
    key: { type: String, required: true, unique: true },
    value: { type: String, required: true },
  },
  { collection: process.env.MONGODB_COLLECTION_CONFIGS, timestamps: true, versionKey: false },
);

export const ConfigModel =
  models.Config || model<ConfigDocument>('Config', ConfigSchema);
