import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { getMember, getMemberByRegistryNumber } from '@/services/member';

/**
 * GET /api/members/:id
 */
export const GET = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { searchParams } = new URL(request.url);
      const by = searchParams.get('by');

      if (by === 'registry') {
        const member = await getMemberByRegistryNumber(id);
        return NextResponse.json(member);
      }

      const member = await getMember(id);
      return NextResponse.json(member);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  }
);
