import { v4 as uuidv4 } from 'uuid';

import { RecordStatus } from '@/enums/records';
import { ConfirmationModel } from '@/models/confirmation';
import { ConfirmationDocument, PaginatedResponse } from '@/types/records';

export const createConfirmation = async (
  payload: Partial<ConfirmationDocument>,
): Promise<ConfirmationDocument> => {
  const data: Partial<ConfirmationDocument> = {
    ...payload,
    recordId: uuidv4(),
    status: RecordStatus.OK,
  };

  return await ConfirmationModel.create(data);
};

export const getConfirmation = async (
  memberId: string,
): Promise<ConfirmationDocument | null> => {
  return await ConfirmationModel.findOne({ memberId });
};

export const getConfirmationByRecordId = async (
  recordId: string,
): Promise<ConfirmationDocument | null> => {
  return await ConfirmationModel.findOne({ recordId });
};

export const getConfirmations = async (
  page: number = 1,
  limit: number = 100,
): Promise<PaginatedResponse<ConfirmationDocument>> => {
  const skip = (page - 1) * limit;

  const data = await ConfirmationModel.find({})
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await ConfirmationModel.countDocuments();

  return { data, total, page, pages: Math.ceil(total / limit) };
};

export const updateConfirmationByRecordId = async (
  recordId: string,
  payload: Partial<ConfirmationDocument>,
): Promise<ConfirmationDocument | null> => {
  return await ConfirmationModel.findOneAndUpdate(
    { recordId },
    payload,
    { returnDocument: 'after' },
  );
};
