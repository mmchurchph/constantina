import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';

import {
  getBaptism,
  getBaptismByRecordId,
  updateBaptismByRecordId,
} from '@/services/baptism';

/**
 * GET /api/records/baptism/:id
 * Query params: ?by=memberId (default: recordId)
 */
export const GET = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { searchParams } = new URL(request.url);
      const by = searchParams.get('by');

      let baptism;
      if (by === 'memberId') {
        baptism = await getBaptism(id);
      } else {
        baptism = await getBaptismByRecordId(id);
      }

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
      const updated = await updateBaptismByRecordId(id, payload);

      if (updated) return NextResponse.json(updated);

      return NextResponse.json({ error: 'Baptism not found' }, { status: 404 });
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);
