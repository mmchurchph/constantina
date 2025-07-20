import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/database';
import { getOfficiants } from '@/services/officiant';

/**
 * GET /api/officiants
 */
export async function GET() {
  try {
    await connectDatabase();
    const officiants = await getOfficiants();

    return NextResponse.json(officiants);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
