import { OfficiantModel } from '@/models/officiant';
import { OfficiantDocument } from '@/types/officiant';

/**
 * Fetches a single officiant by their UUID.
 *
 * @param id - The officiant's UUID.
 * @returns The matching `OfficiantDocument`, or `null` if not found.
 */
export const getOfficiant = async (
  id: string,
): Promise<OfficiantDocument | null> => {
  return await OfficiantModel.findOne({ officiantId: id });
};

/**
 * Fetches all active officiants.
 *
 * @returns An array of `OfficiantDocument` records where `isActive` is `true`.
 */
export const getOfficiants = async (): Promise<OfficiantDocument[]> => {
  return await OfficiantModel.find({ isActive: true });
};
