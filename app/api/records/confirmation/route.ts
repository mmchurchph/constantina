import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { createConfirmation, getConfirmations } from '@/services/confirmation';

/**
 * GET /api/records/confirmation
 * @param request The payload for fetching the Confirmation document
 */
export const GET = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { page, limit } = await request.json();
    const baptisms = await getConfirmations(page, limit);

    return NextResponse.json(baptisms);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});

/**
 * POST /api/records/confirmation
 * @param request The payload for the new Confirmation
 */
export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { payload } = await request.json();
    const confirmation = await createConfirmation(payload);

    return NextResponse.json(confirmation, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
