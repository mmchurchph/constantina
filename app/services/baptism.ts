import { v4 as uuidv4 } from 'uuid';

import { RecordStatus } from '@/enums/records';
import { BaptismModel } from '@/models/baptism';
import { BaptismDocument, PaginatedResponse } from '@/types/records';

export const createBaptism = async (
  payload: Partial<BaptismDocument>,
): Promise<BaptismDocument> => {
  const data: Partial<BaptismDocument> = {
    ...payload,
    recordId: uuidv4(),
    status: RecordStatus.OK,
  };

  return await BaptismModel.create(data);
};

export const getBaptism = async (
  memberId: string,
): Promise<BaptismDocument | null> => {
  return await BaptismModel.findOne({ memberId });
};

export const getBaptismByRecordId = async (
  recordId: string,
): Promise<BaptismDocument | null> => {
  return await BaptismModel.findOne({ recordId });
};

export const getBaptisms = async (
  page: number = 1,
  limit: number = 100,
): Promise<PaginatedResponse<BaptismDocument>> => {
  const skip = (page - 1) * limit;

  const data = await BaptismModel.find({})
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await BaptismModel.countDocuments();

  return { data, total, page, pages: Math.ceil(total / limit) };
};

export const updateBaptismByRecordId = async (
  recordId: string,
  payload: Partial<BaptismDocument>,
): Promise<BaptismDocument | null> => {
  return await BaptismModel.findOneAndUpdate(
    { recordId },
    payload,
    { returnDocument: 'after' },
  );
};
