import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/database';
import { getAdmin } from '@/services/admin';

type RequestParams = {
  params: {
    code: string;
  };
};

/**
 * GET /api/admins/:code
 */
export async function GET(_request: Request, { params }: RequestParams) {
  const { code } = await params;

  try {
    await connectDatabase();
    const admin = await getAdmin(code);

    return NextResponse.json(admin);
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch admin' },
      { status: 500 }
    );
  }
}
