import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { getAdmin, updateAdmin } from '@/services/admin';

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
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;
    const now = new Date();

    try {
      await connectDatabase();
      const updated = await updateAdmin(id, { lastLoginAt: now });

      return NextResponse.json(updated);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  }
);
