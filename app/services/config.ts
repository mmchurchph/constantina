import { ConfigModel } from '@/models/config';
import { ConfigDocument } from '@/types/config';

/**
 * Retrieves all config documents.
 * @returns An array of config documents.
 */
export const getConfigs = async (): Promise<ConfigDocument[]> => {
  return await ConfigModel.find({});
};
