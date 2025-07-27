import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/database';
import { getOfficiant } from '@/services/officiant';

type RequestParams = {
  params: {
    id: string;
  };
};

/**
 * GET /api/officiant/:id
 */
export async function GET(_request: Request, { params }: RequestParams) {
  const { id } = await params;

  try {
    await connectDatabase();
    const officiant = await getOfficiant(id);

    return NextResponse.json(officiant);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
