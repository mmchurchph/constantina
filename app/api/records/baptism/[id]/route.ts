import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/database';
import { getBaptism } from '@/services/baptism';

/**
 * GET /api/records/baptism/:id
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  try {
    await connectDatabase();
    const baptism = await getBaptism(id);

    return NextResponse.json(baptism);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
