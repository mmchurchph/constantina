import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/database';
import { createMember, getMembersByName } from '@/services/member';

/**
 * GET /api/members
 * @param request The payload for the Member
 */
export async function GET(request: Request) {
  try {
    await connectDatabase();

    const { firstName, lastName } = await request.json();
    const members = await getMembersByName(firstName, lastName);

    return NextResponse.json(members);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}

/**
 * POST /api/members
 * @param request The payload for the new Member
 */
export async function POST(request: Request) {
  try {
    await connectDatabase();

    const { payload } = await request.json();
    const member = await createMember(payload);

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
