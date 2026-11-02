import { BaptismModel } from '@mmchurchph/models';

import { BaptismDocument, PaginatedResponse } from '@/types/records';

export const createBaptism = async (
  payload: Partial<BaptismDocument>,
): Promise<BaptismDocument> => {
  const data: Partial<BaptismDocument> = {
    ...payload,
    record_id: crypto.randomUUID(),
  };

  return await BaptismModel.create(data);
};

export const getBaptism = async (
  member_id: string,
): Promise<BaptismDocument | null> => {
  return await BaptismModel.findOne({ member_id, deleted_at: null });
};

export const getBaptismByRecordId = async (
  record_id: string,
): Promise<BaptismDocument | null> => {
  return await BaptismModel.findOne({ record_id, deleted_at: null });
};

export const getBaptisms = async (
  page: number = 1,
  limit: number = 100,
): Promise<PaginatedResponse<BaptismDocument>> => {
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    BaptismModel.find({ deleted_at: null }).skip(skip).limit(limit).sort({ createdAt: -1 }),
    BaptismModel.countDocuments({ deleted_at: null }),
  ]);

  return { data, total, page, pages: Math.ceil(total / limit) };
};

export const updateBaptismByRecordId = async (
  record_id: string,
  payload: Partial<BaptismDocument>,
): Promise<BaptismDocument | null> => {
  return await BaptismModel.findOneAndUpdate(
    { record_id, deleted_at: null },
    payload,
    { returnDocument: 'after' },
  );
};
