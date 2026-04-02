import { v4 as uuidv4 } from 'uuid';

import { RecordStatus } from '@/enums/records';
import { BaptismModel } from '@/models/baptism';
import { BaptismDocument, PaginatedResponse } from '@/types/records';

/**
 * Creates a new baptism record with a generated UUID and default status.
 *
 * @param payload - The baptism fields to persist.
 * @returns The created `BaptismDocument`.
 */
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

/**
 * Fetches the baptism record associated with a member.
 *
 * @param memberId - The UUID of the member.
 * @returns The matching `BaptismDocument`, or `null` if not found.
 */
export const getBaptism = async (
  memberId: string,
): Promise<BaptismDocument | null> => {
  return await BaptismModel.findOne({ memberId });
};

/**
 * Fetches a baptism record by its own record UUID.
 *
 * @param recordId - The baptism record's UUID.
 * @returns The matching `BaptismDocument`, or `null` if not found.
 */
export const getBaptismByRecordId = async (
  recordId: string,
): Promise<BaptismDocument | null> => {
  return await BaptismModel.findOne({ recordId });
};

/**
 * Fetches a paginated list of all baptism records, sorted by creation date descending.
 *
 * @param page - The page number to fetch (1-indexed). Defaults to `1`.
 * @param limit - The maximum number of records per page. Defaults to `100`.
 * @returns A paginated response containing the records and pagination metadata.
 */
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

/**
 * Applies a partial update to a baptism record.
 *
 * @param recordId - The baptism record's UUID.
 * @param payload - The fields to update.
 * @returns The updated `BaptismDocument`, or `null` if not found.
 */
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
