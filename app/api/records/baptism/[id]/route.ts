import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { getBaptism, updateBaptism } from '@/services/baptism';

/**
 * GET /api/records/baptism/:id
 */
export const GET = withApiAuth(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();
      const baptism = await getBaptism(id);

      return NextResponse.json(baptism);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);

/**
 * PATCH /api/records/baptism/:id
 */
export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const payload = await request.json();
      const updated = await updateBaptism(id, payload);

      if (updated) return NextResponse.json(updated);

      return NextResponse.json({ error: 'Baptism not found' }, { status: 404 });
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);
