import mongoose, { model, Schema } from 'mongoose';

import { MemberSex, MemberStatus, MemberSuffix } from '@/enums/member';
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
    suffix: { type: String, enum: Object.values(MemberSuffix) },
    birthDate: { type: Date, required: true },
    birthPlace: { type: String, required: true },
    sex: { type: String, enum: Object.values(MemberSex), required: true },
    parent1: { type: String },
    parent2: { type: String },
    status: { type: String, enum: Object.values(MemberStatus) },
    createdAt: { type: Date },
    updatedAt: { type: Date },
  },
  { collection: MONGODB_COLLECTION_MEMBERS, versionKey: false }
);

export const MemberModel =
  mongoose.models.Member || model<MemberDocument>('Member', MemberSchema);
