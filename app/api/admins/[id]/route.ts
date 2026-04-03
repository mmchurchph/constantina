import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';

import { getAdmin, updateAdmin } from '@/services/admin';
import { createAudit } from '@/services/audit';
import { AUDIT_ACTIONS } from '@/constants/audit';

/**
 * GET /api/admins/:id
 *
 * Fetches an admin document by their numeric code.
 *
 * @param id - The admin's numeric access code.
 * @returns The matching `AdminDocument`, or `null` if not found.
 */
export const GET = withApiAuth(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();
      const admin = await getAdmin(id);

      return NextResponse.json(admin);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  }
);

/**
 * PATCH /api/admins/:id
 *
 * Updates `lastLoginAt` on the admin document and creates an audit entry.
 *
 * @param id - The admin's numeric access code.
 * @returns The updated `AdminDocument`, or `null` if not found.
 */
export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;
    const now = new Date();

    try {
      await connectDatabase();
      const updated = await updateAdmin(id, { last_login: now });

      if (updated) {
        const location = getRequestLocation(request);

        await createAudit(
          { id: updated.admin_id, name: updated.name },
          AUDIT_ACTIONS.ADMIN_AUTH,
          location
        );
      }

      return NextResponse.json(updated);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  }
);
