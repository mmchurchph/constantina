import { ConfigModel } from '@/models/config';
import { ConfigDocument } from '@/types/config';

/**
 * Fetches all config documents.
 *
 * @returns An array of all `ConfigDocument` records.
 */
export const getConfigs = async (): Promise<ConfigDocument[]> => {
  return await ConfigModel.find({});
};
