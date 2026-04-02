import { NextResponse } from 'next/server';

import { AUDIT_ACTIONS } from '@/constants/audit';

import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';

import { createAudit } from '@/services/audit';
import { createConfirmation, getConfirmations } from '@/services/confirmation';

/**
 * GET /api/records/confirmation
 * @param request The payload for fetching the Confirmation document
 */
export const GET = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page') ?? 1);
    const limit = Number(searchParams.get('limit') ?? 20);
    const confirmations = await getConfirmations(page, limit);

    return NextResponse.json(confirmations);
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

    const { admin, payload } = await request.json();
    const confirmation = await createConfirmation(payload);

    if (confirmation) {
      const location = getRequestLocation(request);

      await createAudit(
        { id: admin.adminId, name: admin.name },
        `${AUDIT_ACTIONS.RECORD_CONFIRMATION_CREATE}: ${confirmation.recordId}`,
        location
      );
    }

    return NextResponse.json(confirmation, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
