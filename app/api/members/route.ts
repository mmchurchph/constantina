import { NextResponse } from 'next/server';

import { MEMBER_SEARCH_LIMIT } from '@/constants/api';
import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';
import { createAudit } from '@/services/audit';
import { createMember, searchMembers } from '@/services/member';

export const GET = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { searchParams } = new URL(request.url);
    const parsedLimit = parseInt(searchParams.get('limit') ?? '', 10);
    const parsedSkip = parseInt(searchParams.get('skip') ?? '', 10);
    const limit = isNaN(parsedLimit)
      ? MEMBER_SEARCH_LIMIT
      : Math.min(Math.max(parsedLimit, 1), MEMBER_SEARCH_LIMIT);
    const skip = isNaN(parsedSkip) ? 0 : Math.max(parsedSkip, 0);

    const result = await searchMembers({
      firstName: searchParams.get('firstName') ?? undefined,
      lastName: searchParams.get('lastName') ?? undefined,
      birthDate: searchParams.get('birthDate') ?? undefined,
      registryNumber: searchParams.get('registryNumber') ?? undefined,
      limit,
      skip,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});

export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { admin, payload } = await request.json();
    const member = await createMember(payload);

    if (member) {
      const middleName = member.middle_name ? ` ${member.middle_name}` : '';
      const suffix = member.suffix ? ` ${member.suffix}` : '';
      const fullName = `${member.last_name}, ${member.first_name}${middleName}${suffix}`;

      const location = getRequestLocation(request);

      await createAudit(
        { id: admin.admin_id, name: admin.name },
        'Member Created',
        location,
        {
          target_type: 'Member',
          target_id: member.member_id,
          details: { name: fullName },
        },
      );
    }

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
