import {
  BaptismModel,
  ConfirmationModel,
  MemberDocument,
  MemberModel,
} from '@mmchurchph/models';
import { Member } from '@mmchurchph/types';

import { MEMBER_SEARCH_LIMIT } from '@/constants/api';
import { MemberStatus } from '@/enums/member';
import { MemberSearchResult } from '@/types/member';

export const createMember = async (
  payload: Partial<MemberDocument>,
): Promise<MemberDocument> => {
  const data: Partial<MemberDocument> = {
    ...payload,
    member_id: crypto.randomUUID(),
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
  limit?: number;
  skip?: number;
}): Promise<MemberSearchResult> => {
  const {
    firstName,
    lastName,
    birthDate,
    registryNumber,
    limit = MEMBER_SEARCH_LIMIT,
    skip = 0,
  } = params;

  const parsedBirthDate = birthDate ? new Date(birthDate) : undefined;
  const validBirthDate = parsedBirthDate && !isNaN(parsedBirthDate.getTime()) ? parsedBirthDate : undefined;

  const results = await MemberModel.find({
    ...(firstName && { first_name: { $regex: escapeRegex(firstName), $options: 'i' } }),
    ...(lastName && { last_name: { $regex: escapeRegex(lastName), $options: 'i' } }),
    ...(registryNumber && { registry_number: registryNumber }),
    ...(validBirthDate && { birth_date: validBirthDate }),
  })
    .sort({ last_name: 1, first_name: 1, member_id: 1 })
    .skip(skip)
    .limit(limit + 1)
    .lean<Member[]>();

  const hasMore = results.length > limit;
  const members = hasMore ? results.slice(0, limit) : results;
  const memberIds = members.map(member => member.member_id);

  const [baptizedIds, confirmedIds] = await Promise.all([
    BaptismModel.distinct<string>('member_id', { member_id: { $in: memberIds } }),
    ConfirmationModel.distinct<string>('member_id', { member_id: { $in: memberIds } }),
  ]);
  const baptized = new Set(baptizedIds);
  const confirmed = new Set(confirmedIds);

  return {
    members: members.map(member => ({
      ...member,
      has_baptism: baptized.has(member.member_id),
      has_confirmation: confirmed.has(member.member_id),
    })),
    hasMore,
  };
};

export const updateMember = async (
  memberId: string,
  payload: Partial<MemberDocument>,
): Promise<MemberDocument | null> => {
  return await MemberModel.findOneAndUpdate({ member_id: memberId }, payload, {
    returnDocument: 'after',
  });
};
