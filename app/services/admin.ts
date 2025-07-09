import { AdminDocument } from '@/types/admin';
import { AdminModel } from '@/models/admin';

/**
 * getAdmin
 * This fetches an Admin document based on code value
 * @returns The Admin document or NULL
 */
export const getAdmin = async (code: string): Promise<AdminDocument | null> => {
  return await AdminModel.findOne({ code });
};
