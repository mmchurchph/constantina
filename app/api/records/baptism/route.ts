import { NextResponse } from 'next/server';

import { AUDIT_ACTIONS } from '@/constants/audit';

import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';

import { createAudit } from '@/services/audit';
import { createBaptism, getBaptisms } from '@/services/baptism';

/**
 * GET /api/records/baptism
 *
 * Fetches a paginated list of all baptism records.
 *
 * @param request.query.page - Page number (1-indexed, defaults to `1`).
 * @param request.query.limit - Records per page (defaults to `20`).
 * @returns A `PaginatedResponse` containing `BaptismDocument` records.
 */
export const GET = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page') ?? 1);
    const limit = Number(searchParams.get('limit') ?? 20);
    const baptisms = await getBaptisms(page, limit);

    return NextResponse.json(baptisms);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});

/**
 * POST /api/records/baptism
 *
 * Creates a new baptism record and logs an audit entry.
 *
 * @param request.body.admin - The admin performing the action.
 * @param request.body.payload - The baptism fields to persist.
 * @returns The created `BaptismDocument`.
 */
export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { admin, payload } = await request.json();
    const baptism = await createBaptism(payload);

    if (baptism) {
      const location = getRequestLocation(request);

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
