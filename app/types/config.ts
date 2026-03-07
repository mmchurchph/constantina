import { Document } from 'mongoose';

export interface ConfigDocument extends Document {
  key: string;
  value: string;
  createdAt: Date;
  updatedAt: Date;
}
