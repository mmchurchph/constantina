import mongoose, { model, Schema } from 'mongoose';

import { Sex, Suffix } from '@/enums/member';
import { getCollectionENV } from '@/lib/env';
import { MemberDocument } from '@/types/member';

const { MONGODB_COLLECTION_MEMBERS } = getCollectionENV();

const MemberSchema = new Schema<MemberDocument>(
  {
    memberId: { type: String, required: true, unique: true },
    registryNumber: { type: String, required: true },
    firstName: { type: String, required: true },
    middleName: { type: String },
    lastName: { type: String, required: true },
    suffix: { type: Suffix },
    birthDate: { type: Date },
    birthPlace: { type: String, required: true },
    sex: { type: Sex },
    parent1: { type: String },
    parent2: { type: String },
    status: { type: String },
    createdAt: { type: Date },
    updatedAt: { type: Date },
  },
  { collection: MONGODB_COLLECTION_MEMBERS, versionKey: false }
);

export const MemberModel =
  mongoose.models.Member || model<MemberDocument>('Member', MemberSchema);
