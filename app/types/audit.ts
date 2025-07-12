import { Document } from 'mongoose';

export interface AuditDocument extends Document {
  adminId: string;
  adminName: string;
  action: string;
  createdAt: Date;
  expiresAt: Date;
}
