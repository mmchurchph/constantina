import { OfficiantModel } from '@/models/officiant';
import { OfficiantDocument } from '@/types/officiant';

/**
 * getOfficiant
 * This fetches an Officiant document by ID
 * @returns The Officiant document or NULL
 */
export const getOfficiant = async (
  id: string
): Promise<OfficiantDocument | null> => {
  return await OfficiantModel.findOne({ officiantId: id });
};

/**
 * getOfficiants
 * This fetches the list of active officiants
 * @returns The Officiant documents or NULL
 */
export const getOfficiants = async (): Promise<OfficiantDocument[]> => {
  return await OfficiantModel.find({ isActive: true });
};
