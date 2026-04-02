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
 *
 * Fetches a confirmation record by record UUID or member UUID.
 *
 * @param id - The record UUID (default) or member UUID.
 * @param request.query.by - Pass `memberId` to look up by member UUID instead of record UUID.
 * @returns The matching `ConfirmationDocument`, or `null` if not found.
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
 *
 * Applies a partial update to a confirmation record.
 *
 * @param id - The confirmation record's UUID.
 * @param request.body - The fields to update.
 * @returns The updated `ConfirmationDocument`, or a 404 if not found.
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
