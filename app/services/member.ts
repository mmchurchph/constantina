import { v4 as uuidv4 } from 'uuid';

import { MemberDocument, MemberModel } from '@mmchurchph/models';

import { MemberStatus } from '@/enums/member';

export const createMember = async (
  payload: Partial<MemberDocument>,
): Promise<MemberDocument> => {
  const data: Partial<MemberDocument> = {
    ...payload,
    member_id: uuidv4(),
    status: MemberStatus.OK,
  };

  return await MemberModel.create(data);
};

export const getMember = async (
  memberId: string,
): Promise<MemberDocument | null> => {
  return await MemberModel.findOne({ member_id: memberId });
};

export const getMemberByRegistryNumber = async (
  registryNumber: string,
): Promise<MemberDocument | null> => {
  return await MemberModel.findOne({ registry_number: registryNumber });
};


const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const searchMembers = async (params: {
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  registryNumber?: string;
}): Promise<MemberDocument[]> => {
  const { firstName, lastName, birthDate, registryNumber } = params;

  const parsedBirthDate = birthDate ? new Date(birthDate) : undefined;
  const validBirthDate = parsedBirthDate && !isNaN(parsedBirthDate.getTime()) ? parsedBirthDate : undefined;

  return await MemberModel.find({
    ...(firstName && { first_name: { $regex: escapeRegex(firstName), $options: 'i' } }),
    ...(lastName && { last_name: { $regex: escapeRegex(lastName), $options: 'i' } }),
    ...(registryNumber && { registry_number: registryNumber }),
    ...(validBirthDate && { birth_date: validBirthDate }),
  });
};

export const updateMember = async (
  memberId: string,
  payload: Partial<MemberDocument>,
): Promise<MemberDocument | null> => {
  return await MemberModel.findOneAndUpdate({ member_id: memberId }, payload, {
    returnDocument: 'after',
  });
};
