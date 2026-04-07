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
 * Searches for members by any combination of first name, last name,
 * date of birth, or registry number. Name fields use case-insensitive
 * partial matching; birthDate and registryNumber are exact.
 *
 * @param params.firstName - First name substring to filter by.
 * @param params.lastName - Last name substring to filter by.
 * @param params.birthDate - ISO date string to filter by.
 * @param params.registryNumber - Exact registry number to match.
 * @returns An array of matching `MemberDocument` records.
 */
export const searchMembers = async (params: {
  firstName?: string;
  lastName?: string;
  birthDate?: string;
  registryNumber?: string;
}): Promise<MemberDocument[]> => {
  const { firstName, lastName, birthDate, registryNumber } = params;

  return await MemberModel.find({
    ...(firstName && { first_name: { $regex: firstName, $options: 'i' } }),
    ...(lastName && { last_name: { $regex: lastName, $options: 'i' } }),
    ...(registryNumber && { registry_number: registryNumber }),
    ...(birthDate && { birth_date: new Date(birthDate) }),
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
