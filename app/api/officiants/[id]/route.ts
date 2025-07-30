import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { getOfficiant } from '@/services/officiant';

/**
 * GET /api/officiant/:id
 */
export const GET = withApiAuth(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();
      const officiant = await getOfficiant(id);

      return NextResponse.json(officiant);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  }
);
