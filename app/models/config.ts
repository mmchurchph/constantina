import { model, models, Schema } from 'mongoose';

import { COLLECTION_NAMES } from '@/lib/env';
import { ConfigDocument } from '@/types/config';

const ConfigSchema = new Schema<ConfigDocument>(
  {
    key: { type: String, required: true, unique: true },
    value: { type: String, required: true },
  },
  { collection: COLLECTION_NAMES.CONFIGS, timestamps: true, versionKey: false },
);

export const ConfigModel =
  models.Config || model<ConfigDocument>('Config', ConfigSchema);
