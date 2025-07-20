import { AuditModel } from '@/models/audit';
import { AuditDocument } from '@/types/audit';
import { AdminDocument } from '@/types/admin';

/**
 * createAudit
 * This creates a new Audit document
 * @param payload The Admin document for the admin
 * @param action The action taken by the admin
 * @returns The created Audit document
 */
export const createAudit = async (
  payload: AdminDocument,
  action: string,
  location: string
): Promise<AuditDocument> => {
  const now = new Date();
  const expiresAt = new Date(now);
  expiresAt.setFullYear(expiresAt.getFullYear() + 2);

  const data: Partial<AuditDocument> = {
    adminId: payload.adminId,
    adminName: payload.name,
    location,
    action,
    createdAt: now,
    expiresAt,
  };

  return await AuditModel.create(data);
};

/**
 * getAudits
 * This fetches an Audit document based on code value
 * @returns The Audit document or NULL
 */
export const getAudits = async (): Promise<AuditDocument[]> => {
  return await AuditModel.find({});
};
