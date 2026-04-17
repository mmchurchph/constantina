import { OfficiantDocument, OfficiantModel } from '@mmchurchph/models';

export const getOfficiant = async (
  id: string,
): Promise<OfficiantDocument | null> => {
  return await OfficiantModel.findOne({ officiant_id: id });
};

export const getOfficiants = async (): Promise<OfficiantDocument[]> => {
  return await OfficiantModel.find({ is_active: true });
};
