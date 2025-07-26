import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { getMember, getMemberByRegistryNumber } from '@/services/member';

type RequestParams = {
  params: {
    id: string;
  };
};

/**
 * GET /api/members/:id
 */
export async function GET(request: Request, { params }: RequestParams) {
  const { id } = await params;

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
