import { ConfigModel } from '@/models/config';
import { ConfigDocument } from '@/types/config';

export const getConfigs = async (): Promise<ConfigDocument[]> => {
  return await ConfigModel.find({});
};
