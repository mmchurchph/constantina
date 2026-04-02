import { model, models, Schema } from 'mongoose';

import { MemberSex, MemberStatus, MemberSuffix } from '@/enums/member';
import { COLLECTION_NAMES } from '@/lib/env';
import { MemberDocument } from '@/types/member';

const MemberSchema = new Schema<MemberDocument>(
  {
    memberId: { type: String, required: true, unique: true },
    registryNumber: { type: String, required: true },
    firstName: { type: String, required: true },
    middleName: { type: String },
    lastName: { type: String, required: true },
    suffix: { type: String, enum: Object.values(MemberSuffix) },
    birthDate: { type: Date, required: true },
    birthPlace: { type: String },
    sex: { type: String, enum: Object.values(MemberSex), required: true },
    parent1: { type: String },
    parent2: { type: String },
    status: { type: String, enum: Object.values(MemberStatus) },
  },
  { collection: COLLECTION_NAMES.MEMBERS, timestamps: true, versionKey: false }
);

export const MemberModel =
  models.Member || model<MemberDocument>('Member', MemberSchema);
