import { NextResponse } from 'next/server';

import { AUDIT_ACTIONS } from '@/constants/audit';

import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';

import { createMember, searchMembers } from '@/services/member';
import { createAudit } from '@/services/audit';

/**
 * GET /api/members
 *
 * Searches for members by name.
 *
 * @param request.query.firstName - First name to filter by (optional).
 * @param request.query.lastName - Last name to filter by (optional).
 * @returns An array of matching `MemberDocument` records.
 */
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

/**
 * POST /api/members
 *
 * Creates a new member and logs an audit entry.
 *
 * @param request.body.admin - The admin performing the action.
 * @param request.body.payload - The member fields to persist.
 * @returns The created `MemberDocument`.
 */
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
        `${AUDIT_ACTIONS.MEMBER_CREATE}: ${fullName}`,
        location,
      );
    }

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
