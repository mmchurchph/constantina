import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';

import {
  getConfirmation,
  getConfirmationByRecordId,
  updateConfirmationByRecordId,
} from '@/services/confirmation';

/**
 * GET /api/records/confirmation/:id
 */
export const GET = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();
      const { searchParams } = new URL(request.url);
      const by = searchParams.get('by');

      let confirmation;
      if (by === 'memberId') {
        confirmation = await getConfirmation(id);
      } else {
        confirmation = await getConfirmationByRecordId(id);
      }

      return NextResponse.json(confirmation);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);

/**
 * PATCH /api/records/confirmation/:id
 */
export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const payload = await request.json();
      const updated = await updateConfirmationByRecordId(id, payload);

      if (updated) return NextResponse.json(updated);

      return NextResponse.json(
        { error: 'Confirmation not found' },
        { status: 404 },
      );
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);
