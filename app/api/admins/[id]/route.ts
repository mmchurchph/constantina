import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/database';
import { getAdmin } from '@/services/admin';

type RequestParams = {
  params: {
    id: string;
  };
};

/**
 * GET /api/admins/:id
 */
export async function GET(_request: Request, { params }: RequestParams) {
  const { id } = await params;

  try {
    await connectDatabase();
    const admin = await getAdmin(id);

    return NextResponse.json(admin);
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch admin' },
      { status: 500 }
    );
  }
}
