import { v4 as uuidv4 } from 'uuid';

import { MemberStatus } from '@/enums/member';
import { MemberModel } from '@/models/member';
import { MemberDocument } from '@/types/member';

/**
 * createMember
 * This creates a new Member document
 * @param payload The object for Member information
 * @returns The created Member document
 */
export const createMember = async (
  payload: Partial<MemberDocument>
): Promise<MemberDocument> => {
  const now = new Date();

  const data: Partial<MemberDocument> = {
    ...payload,
    memberId: uuidv4(),
    status: MemberStatus.OK,
    createdAt: now,
    updatedAt: now,
  };

  return await MemberModel.create(data);
};

/**
 * getMember
 * This fetches a Member document
 * @param memberId The UUID of the member
 * @returns The Member document or NULL
 */
export const getMember = async (
  memberId: string
): Promise<MemberDocument | null> => {
  return await MemberModel.findOne({ memberId });
};

/**
 * getMember
 * This fetches a Member document
 * @param registryNumber The registry number of the member
 * @returns The Member document or NULL
 */
export const getMemberByRegistryNumber = async (
  registryNumber: string
): Promise<MemberDocument | null> => {
  return await MemberModel.findOne({ registryNumber });
};

/**
 * getMembersByName
 * This fetches a Member document
 * @returns The Member document or NULL
 */
export const getMembersByName = async (
  firstName: string | null,
  lastName: string | null
): Promise<MemberDocument[]> => {
  return await MemberModel.find({
    ...(firstName && { firstName }),
    ...(lastName && { lastName }),
  });
};

/**
 * updateMember
 * Updates a Member document by memberId
 */
export const updateMember = async (
  memberId: string,
  payload: Partial<MemberDocument>
): Promise<MemberDocument | null> => {
  const now = new Date();

  return await MemberModel.findOneAndUpdate(
    { memberId },
    { ...payload, updatedAt: now },
    { returnDocument: 'after' }
  );
};
