import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { getOfficiants } from '@/services/officiant';

/**
 * GET /api/officiants
 */
export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const officiants = await getOfficiants();

    return NextResponse.json(officiants);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
