import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';

import { createMember, getMembersByName } from '@/services/member';
import { createAudit } from '@/services/audit';
import { AUDIT_ACTIONS } from '@/constants/audit';

/**
 * GET /api/members
 * @param request The payload for the Member
 */
export const GET = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { searchParams } = new URL(request.url);
    const firstName = searchParams.get('firstName') ?? '';
    const lastName = searchParams.get('lastName') ?? '';
    const members = await getMembersByName(firstName, lastName);

    return NextResponse.json(members);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});

/**
 * POST /api/members
 * @param request The payload for the new Member
 */
export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { admin, payload } = await request.json();
    const member = await createMember(payload);

    if (member) {
      const middleName = member.middleName ? ` ${member.middleName}` : '';
      const suffix = member.suffix ? ` ${member.suffix}` : '';
      const fullName = `${member.lastName}, ${member.firstName}${middleName}${suffix}`;

      const location = getRequestLocation(request);

      await createAudit(
        { id: admin.adminId, name: admin.name },
        `${AUDIT_ACTIONS.MEMBER_CREATE}: ${fullName}`,
        location
      );
    }

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
