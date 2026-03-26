import { v4 as uuidv4 } from 'uuid';

import { RecordStatus } from '@/enums/records';
import { ConfirmationModel } from '@/models/confirmation';
import { ConfirmationDocument } from '@/types/records';

/**
 * createConfirmation
 * This creates a new Confirmation document
 * @param payload The object for Confirmation information
 * @returns The created Confirmation document
 */
export const createConfirmation = async (
  payload: Partial<ConfirmationDocument>,
): Promise<ConfirmationDocument> => {
  const now = new Date();

  const data: Partial<ConfirmationDocument> = {
    ...payload,
    recordId: uuidv4(),
    status: RecordStatus.OK,
    createdAt: now,
    updatedAt: now,
  };

  return await ConfirmationModel.create(data);
};

/**
 * getConfirmation
 * This fetches a Confirmation document
 * @param memberId The UUID of the member associated with the record
 * @returns The Confirmation document or NULL
 */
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

/**
 * getConfirmations
 * This fetches Confirmation documents based on parameters
 * @param page The current page to be fetched
 * @param limit The maximum number of documents to fetch
 * @returns The Confirmation document or NULL
 */
export const getConfirmations = async (
  page: number = 1,
  limit: number = 100,
): Promise<{
  data: ConfirmationDocument[];
  total: number;
  page: number;
  pages: number;
}> => {
  const skip = (page - 1) * limit;

  const data = await ConfirmationModel.find({})
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await ConfirmationModel.countDocuments();

  return {
    data,
    total,
    page,
    pages: Math.ceil(total / limit),
  };
};

export const updateConfirmation = async (
  memberId: string,
  payload: Partial<ConfirmationDocument>,
): Promise<ConfirmationDocument | null> => {
  const now = new Date();

  return await ConfirmationModel.findOneAndUpdate(
    { memberId },
    { ...payload, updatedAt: now },
    { returnDocument: 'after' },
  );
};

export const updateConfirmationByRecordId = async (
  recordId: string,
  payload: Partial<ConfirmationDocument>,
): Promise<ConfirmationDocument | null> => {
  const now = new Date();

  return await ConfirmationModel.findOneAndUpdate(
    { recordId },
    { ...payload, updatedAt: now },
    { returnDocument: 'after' },
  );
};
