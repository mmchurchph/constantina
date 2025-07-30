import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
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

    const { payload } = await request.json();
    const baptism = await createBaptism(payload);

    return NextResponse.json(baptism, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
