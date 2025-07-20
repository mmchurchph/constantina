import { OfficiantModel } from '@/models/officiant';
import { OfficiantDocument } from '@/types/officiant';

/**
 * getOfficiants
 * This fetches the list of active officiants
 * @returns The Officiant documents or NULL
 */
export const getOfficiants = async (): Promise<OfficiantDocument[]> => {
  return await OfficiantModel.find({}, { isActive: true });
};
