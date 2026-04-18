import { AuditModel } from '@/models/audit';
import { AuditDocument } from '@/types/audit';

export const createAudit = async (
  payload: { id: string; name: string },
  action: string,
  location: string
): Promise<AuditDocument> => {
  const expiresAt = new Date();
  expiresAt.setFullYear(expiresAt.getFullYear() + 2);

  const data: Partial<AuditDocument> = {
    adminId: payload.id,
    adminName: payload.name,
    location,
    action,
    expiresAt,
  };

  return await AuditModel.create(data);
};
