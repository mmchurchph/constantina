import { Document } from 'mongoose';

export interface AdminDocument extends Document {
  adminId: string;
  code: string;
  name: string;
  lastLoginAt: Date;
  createdAt: Date;
  updatedAt: Date;
}
