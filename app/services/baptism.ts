import { v4 as uuidv4 } from 'uuid';

import { RecordStatus } from '@/enums/records';
import { BaptismModel } from '@/models/baptism';
import { BaptismDocument } from '@/types/records';

/**
 * createBaptism
 * This creates a new Baptism document
 * @param payload The object for Baptism information
 * @returns The created Baptism document
 */
export const createBaptism = async (
  payload: Partial<BaptismDocument>,
): Promise<BaptismDocument> => {
  const now = new Date();

  const data: Partial<BaptismDocument> = {
    ...payload,
    recordId: uuidv4(),
    status: RecordStatus.OK,
    createdAt: now,
    updatedAt: now,
  };

  return await BaptismModel.create(data);
};

/**
 * getBaptism
 * This fetches a Baptism document
 * @param memberId The UUID of the member associated with the record
 * @returns The Baptism document or NULL
 */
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

/**
 * getBaptisms
 * This fetches Baptism documents based on parameters
 * @param page The current page to be fetched
 * @param limit The maximum number of documents to fetch
 * @returns The Baptism document or NULL
 */
export const getBaptisms = async (
  page: number = 1,
  limit: number = 100,
): Promise<{
  data: BaptismDocument[];
  total: number;
  page: number;
  pages: number;
}> => {
  const skip = (page - 1) * limit;

  const data = await BaptismModel.find({})
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await BaptismModel.countDocuments();

  return {
    data,
    total,
    page,
    pages: Math.ceil(total / limit),
  };
};

export const updateBaptism = async (
  memberId: string,
  payload: Partial<BaptismDocument>,
): Promise<BaptismDocument | null> => {
  const now = new Date();

  return await BaptismModel.findOneAndUpdate(
    { memberId },
    { ...payload, updatedAt: now },
    { returnDocument: 'after' },
  );
};

export const updateBaptismByRecordId = async (
  recordId: string,
  payload: Partial<BaptismDocument>,
): Promise<BaptismDocument | null> => {
  const now = new Date();

  return await BaptismModel.findOneAndUpdate(
    { recordId },
    { ...payload, updatedAt: now },
    { returnDocument: 'after' },
  );
};
