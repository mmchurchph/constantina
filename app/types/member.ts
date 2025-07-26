import { Document } from 'mongoose';
import { MemberSex, MemberStatus, MemberSuffix } from '@/enums/member';
import { BaptismDocument, ConfirmationDocument } from '@/types/records';

export interface MemberDocument extends Document {
  memberId: string;
  registryNumber: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  suffix?: MemberSuffix;
  birthDate: Date;
  birthPlace: string;
  sex: MemberSex;
  parent1?: string;
  parent2?: string;
  status: MemberStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface MemberData {
  member: MemberDocument | null;
  baptism: BaptismDocument | null;
  confirmation: ConfirmationDocument | null;
}
