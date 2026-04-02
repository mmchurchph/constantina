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
 *
 * Fetches a baptism record by record UUID or member UUID.
 *
 * @param id - The record UUID (default) or member UUID.
 * @param request.query.by - Pass `memberId` to look up by member UUID instead of record UUID.
 * @returns The matching `BaptismDocument`, or `null` if not found.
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
 *
 * Applies a partial update to a baptism record.
 *
 * @param id - The baptism record's UUID.
 * @param request.body - The fields to update.
 * @returns The updated `BaptismDocument`, or a 404 if not found.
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
