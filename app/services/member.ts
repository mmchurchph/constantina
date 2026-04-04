import { v4 as uuidv4 } from 'uuid';
import { MemberDocument, MemberModel } from '@mmchurchph/models';
import { MemberStatus } from '@/enums/member';

/**
 * Creates a new member document with a generated UUID and default status.
 *
 * @param payload - The member fields to persist.
 * @returns The created `MemberDocument`.
 */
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

/**
 * Fetches a member by their UUID.
 *
 * @param memberId - The member's UUID.
 * @returns The matching `MemberDocument`, or `null` if not found.
 */
export const getMember = async (
  memberId: string,
): Promise<MemberDocument | null> => {
  return await MemberModel.findOne({ member_id: memberId });
};

/**
 * Fetches a member by their registry number.
 *
 * @param registryNumber - The member's church registry number.
 * @returns The matching `MemberDocument`, or `null` if not found.
 */
export const getMemberByRegistryNumber = async (
  registryNumber: string,
): Promise<MemberDocument | null> => {
  return await MemberModel.findOne({ registry_number: registryNumber });
};

/**
 * Searches for members by first and/or last name. Omitting a parameter
 * skips that field in the query.
 *
 * @param firstName - First name to filter by, or an empty string to skip.
 * @param lastName - Last name to filter by, or an empty string to skip.
 * @returns An array of matching `MemberDocument` records.
 */
export const getMembersByName = async (
  firstName: string,
  lastName: string,
): Promise<MemberDocument[]> => {
  return await MemberModel.find({
    ...(firstName && { first_name: firstName }),
    ...(lastName && { last_name: lastName }),
  });
};

/**
 * Applies a partial update to a member document.
 *
 * @param memberId - The member's UUID.
 * @param payload - The fields to update.
 * @returns The updated `MemberDocument`, or `null` if not found.
 */
export const updateMember = async (
  memberId: string,
  payload: Partial<MemberDocument>,
): Promise<MemberDocument | null> => {
  return await MemberModel.findOneAndUpdate({ member_id: memberId }, payload, {
    returnDocument: 'after',
  });
};
