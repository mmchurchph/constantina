import { NextResponse } from 'next/server';

import { AUDIT_ACTIONS } from '@/constants/audit';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';

import { createAudit } from '@/services/audit';
import { createBaptism, getBaptisms } from '@/services/baptism';

/**
 * GET /api/records/baptism
 * @param request The payload for fetching the Baptism document
 */
export const GET = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { page, limit } = await request.json();
    const baptisms = await getBaptisms(page, limit);

    return NextResponse.json(baptisms);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});

/**
 * POST /api/records/baptism
 * @param request The payload for the new Baptism
 */
export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { admin, payload } = await request.json();
    const baptism = await createBaptism(payload);

    if (baptism) {
      const country = request.headers.get('x-vercel-ip-country') || 'Unknown';
      const region = request.headers.get('x-vercel-ip-region') || 'Unknown';
      const city = request.headers.get('x-vercel-ip-city') || 'Unknown';
      const location = `${city}, ${region}, ${country}`;

      await createAudit(
        { id: admin.adminId, name: admin.name },
        `${AUDIT_ACTIONS.RECORD_BAPTISM_CREATE}: ${baptism.recordId}`,
        location
      );
    }

    return NextResponse.json(baptism, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
