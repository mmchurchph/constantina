import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { getConfirmation } from '@/services/confirmation';

/**
 * GET /api/records/confirmation/:id
 */
export const GET = withApiAuth(
  async (_request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();
      const confirmation = await getConfirmation(id);

      return NextResponse.json(confirmation);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  }
);
