import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';
import { createAudit } from '@/services/audit';
import { createBaptism, getBaptisms } from '@/services/baptism';
import { getMember } from '@/services/member';

export const GET = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page') ?? 1);
    const limit = Number(searchParams.get('limit') ?? 20);
    const baptisms = await getBaptisms(page, limit);

    return NextResponse.json(baptisms);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});

export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { admin, payload } = await request.json();
    const member = await getMember(payload.member_id);

    if (!member) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    }

    if (member.deleted_at) {
      return NextResponse.json({ error: 'Member is deleted' }, { status: 409 });
    }

    const baptism = await createBaptism(payload);

    if (baptism) {
      const location = getRequestLocation(request);

      await createAudit(
        { id: admin.admin_id, name: admin.name },
        'Record Created',
        location,
        { target_type: 'Record', target_id: baptism.record_id },
      );
    }

    return NextResponse.json(baptism, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
