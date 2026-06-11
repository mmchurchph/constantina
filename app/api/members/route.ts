import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';
import { createAudit } from '@/services/audit';
import { createMember, searchMembers } from '@/services/member';

export const GET = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { searchParams } = new URL(request.url);
    const members = await searchMembers({
      firstName: searchParams.get('firstName') ?? undefined,
      lastName: searchParams.get('lastName') ?? undefined,
      birthDate: searchParams.get('birthDate') ?? undefined,
      registryNumber: searchParams.get('registryNumber') ?? undefined,
    });

    return NextResponse.json(members);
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
