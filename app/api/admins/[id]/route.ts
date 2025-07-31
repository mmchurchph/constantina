import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';

import { getAdmin, updateAdmin } from '@/services/admin';
import { createAudit } from '@/services/audit';
import { AUDIT_ACTIONS } from '@/constants/audit';

/**
 * GET /api/admins/:id
 * @param id The admin code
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
 * @param id The admin code
 */
export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;
    const now = new Date();

    try {
      await connectDatabase();
      const updated = await updateAdmin(id, { lastLoginAt: now });

      if (updated) {
        const country = request.headers.get('x-vercel-ip-country') || 'Unknown';
        const region = request.headers.get('x-vercel-ip-region') || 'Unknown';
        const city = request.headers.get('x-vercel-ip-city') || 'Unknown';
        const location = `${city}, ${region}, ${country}`;

        await createAudit(
          { id: updated.adminId, name: updated.name },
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
