import { v4 as uuidv4 } from 'uuid';

import { BaptismModel } from '@mmchurchph/models';

import { RecordStatus } from '@/enums/records';
import { BaptismDocument, PaginatedResponse } from '@/types/records';

export const createBaptism = async (
  payload: Partial<BaptismDocument>,
): Promise<BaptismDocument> => {
  const data: Partial<BaptismDocument> = {
    ...payload,
    record_id: uuidv4(),
    status: RecordStatus.OK,
  };

  return await BaptismModel.create(data);
};

export const getBaptism = async (
  member_id: string,
): Promise<BaptismDocument | null> => {
  return await BaptismModel.findOne({ member_id });
};

export const getBaptismByRecordId = async (
  record_id: string,
): Promise<BaptismDocument | null> => {
  return await BaptismModel.findOne({ record_id });
};

export const getBaptisms = async (
  page: number = 1,
  limit: number = 100,
): Promise<PaginatedResponse<BaptismDocument>> => {
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    BaptismModel.find({}).skip(skip).limit(limit).sort({ createdAt: -1 }),
    BaptismModel.countDocuments(),
  ]);

  return { data, total, page, pages: Math.ceil(total / limit) };
};

export const updateBaptismByRecordId = async (
  record_id: string,
  payload: Partial<BaptismDocument>,
): Promise<BaptismDocument | null> => {
  return await BaptismModel.findOneAndUpdate(
    { record_id },
    payload,
    { returnDocument: 'after' },
  );
};
