import { AuditModel } from '@/models/audit';
import { AuditDocument } from '@/types/audit';

/**
 * Creates a new audit log entry. Records expire automatically after 2 years.
 *
 * @param payload - The admin identity (`id` and `name`) performing the action.
 * @param action - A string describing the action taken (use `AUDIT_ACTIONS` constants).
 * @param location - The request location derived from Vercel geo headers.
 * @returns The created `AuditDocument`.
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
