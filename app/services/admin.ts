import { AdminDocument, AdminModel } from '@mmchurchph/models';

export const getAdmin = async (code: string): Promise<AdminDocument | null> => {
  return await AdminModel.findOne({ password: code });
};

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
