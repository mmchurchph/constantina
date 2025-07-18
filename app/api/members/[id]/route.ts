import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/database';
import { getMember } from '@/services/member';

type RequestParams = {
  params: {
    id: string;
  };
};

/**
 * GET /api/members/:id
 */
export async function GET(_request: Request, { params }: RequestParams) {
  const { id } = await params;

  try {
    await connectDatabase();
    const member = await getMember(id);

    return NextResponse.json(member);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
