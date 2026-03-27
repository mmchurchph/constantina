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

/**
 * updateAdmin
 * This updates an Admin document
 * @param code The admin code
 * @param updates The updated fields for the Admin document
 * @returns The updated Admin document
 */
export const updateAdmin = async (
  code: string,
  updates: Partial<AdminDocument>
): Promise<AdminDocument | null> => {
  return await AdminModel.findOneAndUpdate(
    { code },
    { ...updates },
    { returnDocument: 'after' }
  );
};
