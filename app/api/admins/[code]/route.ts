import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/database';
import { getAdmin, updateAdmin } from '@/services/admin';

/**
 * GET /api/admins/:code
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;

  try {
    await connectDatabase();
    const admin = await getAdmin(code);

    return NextResponse.json(admin);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}

/**
 * PATCH /api/admins/:code
 */
export async function PATCH(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const now = new Date();

  try {
    await connectDatabase();
    const updated = await updateAdmin(code, { lastLoginAt: now });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
