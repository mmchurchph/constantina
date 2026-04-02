import { v4 as uuidv4 } from 'uuid';

import { RecordStatus } from '@/enums/records';
import { ConfirmationModel } from '@/models/confirmation';
import { ConfirmationDocument, PaginatedResponse } from '@/types/records';

/**
 * Creates a new confirmation record with a generated UUID and default status.
 *
 * @param payload - The confirmation fields to persist.
 * @returns The created `ConfirmationDocument`.
 */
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

/**
 * Fetches the confirmation record associated with a member.
 *
 * @param memberId - The UUID of the member.
 * @returns The matching `ConfirmationDocument`, or `null` if not found.
 */
export const getConfirmation = async (
  memberId: string,
): Promise<ConfirmationDocument | null> => {
  return await ConfirmationModel.findOne({ memberId });
};

/**
 * Fetches a confirmation record by its own record UUID.
 *
 * @param recordId - The confirmation record's UUID.
 * @returns The matching `ConfirmationDocument`, or `null` if not found.
 */
export const getConfirmationByRecordId = async (
  recordId: string,
): Promise<ConfirmationDocument | null> => {
  return await ConfirmationModel.findOne({ recordId });
};

/**
 * Fetches a paginated list of all confirmation records, sorted by creation date descending.
 *
 * @param page - The page number to fetch (1-indexed). Defaults to `1`.
 * @param limit - The maximum number of records per page. Defaults to `100`.
 * @returns A paginated response containing the records and pagination metadata.
 */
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

/**
 * Applies a partial update to a confirmation record.
 *
 * @param recordId - The confirmation record's UUID.
 * @param payload - The fields to update.
 * @returns The updated `ConfirmationDocument`, or `null` if not found.
 */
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
