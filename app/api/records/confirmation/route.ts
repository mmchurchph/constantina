import { NextResponse } from 'next/server';

import { AUDIT_ACTIONS } from '@/constants/audit';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';

import { createAudit } from '@/services/audit';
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

    const { admin, payload } = await request.json();
    const confirmation = await createConfirmation(payload);

    if (confirmation) {
      const country = request.headers.get('x-vercel-ip-country') || 'Unknown';
      const region = request.headers.get('x-vercel-ip-region') || 'Unknown';
      const city = request.headers.get('x-vercel-ip-city') || 'Unknown';
      const location = `${city}, ${region}, ${country}`;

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
