import { AdminDocument, AdminModel } from '@mmchurchph/models';

/**
 * Fetches an admin document by their numeric code.
 *
 * @param code - The admin's numeric access code.
 * @returns The matching `AdminDocument`, or `null` if not found.
 */
export const getAdmin = async (code: string): Promise<AdminDocument | null> => {
  return await AdminModel.findOne({ password: code });
};

/**
 * Applies a partial update to an admin document.
 *
 * @param code - The admin's numeric access code.
 * @param updates - The fields to update.
 * @returns The updated `AdminDocument`, or `null` if not found.
 */
export const updateAdmin = async (
  code: string,
  updates: Partial<AdminDocument>
): Promise<AdminDocument | null> => {
  return await AdminModel.findOneAndUpdate(
    { password: code },
    updates,
    { returnDocument: 'after' }
  );
};
