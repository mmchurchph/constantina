import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/database';
import { getConfirmation } from '@/services/confirmation';

type RequestParams = {
  params: {
    id: string;
  };
};

/**
 * GET /api/records/confirmation/:id
 */
export async function GET(_request: Request, { params }: RequestParams) {
  const { id } = await params;

  try {
    await connectDatabase();
    const confirmation = await getConfirmation(id);

    return NextResponse.json(confirmation);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
