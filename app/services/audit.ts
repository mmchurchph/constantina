import { AuditModel } from '@/models/audit';
import { AuditDocument } from '@/types/audit';

/**
 * createAudit
 * This creates a new Audit document
 * @param payload The Admin document for the admin
 * @param action The action taken by the admin
 * @returns The created Audit document
 */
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
