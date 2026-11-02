import { ConfirmationModel } from '@mmchurchph/models';

import { ConfirmationDocument, PaginatedResponse } from '@/types/records';

export const createConfirmation = async (
  payload: Partial<ConfirmationDocument>,
): Promise<ConfirmationDocument> => {
  const data: Partial<ConfirmationDocument> = {
    ...payload,
    record_id: crypto.randomUUID(),
  };

  return await ConfirmationModel.create(data);
};

export const getConfirmation = async (
  member_id: string,
): Promise<ConfirmationDocument | null> => {
  return await ConfirmationModel.findOne({ member_id, deleted_at: null });
};

export const getConfirmationByRecordId = async (
  record_id: string,
): Promise<ConfirmationDocument | null> => {
  return await ConfirmationModel.findOne({ record_id, deleted_at: null });
};

export const getConfirmations = async (
  page: number = 1,
  limit: number = 100,
): Promise<PaginatedResponse<ConfirmationDocument>> => {
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    ConfirmationModel.find({ deleted_at: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
    ConfirmationModel.countDocuments({ deleted_at: null }),
  ]);

  return { data, total, page, pages: Math.ceil(total / limit) };
};

export const updateConfirmationByRecordId = async (
  record_id: string,
  payload: Partial<ConfirmationDocument>,
): Promise<ConfirmationDocument | null> => {
  return await ConfirmationModel.findOneAndUpdate(
    { record_id, deleted_at: null },
    payload,
    { returnDocument: 'after' },
  );
};
