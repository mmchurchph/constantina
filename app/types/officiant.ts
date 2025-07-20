import { Document } from 'mongoose';

export interface OfficiantDocument extends Document {
  officiantId: string;
  title: string | null;
  firstName: string;
  middleName: string;
  lastName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
