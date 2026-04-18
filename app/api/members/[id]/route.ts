import { NextResponse } from 'next/server';

import { AUDIT_ACTIONS } from '@/constants/audit';

import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';

import { createAudit } from '@/services/audit';
import {
  getMember,
  getMemberByRegistryNumber,
  updateMember,
} from '@/services/member';

export const GET = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { searchParams } = new URL(request.url);
      const by = searchParams.get('by');

      if (by === 'registry') {
        const member = await getMemberByRegistryNumber(id);
        return NextResponse.json(member);
      }

      const member = await getMember(id);
      return NextResponse.json(member);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);

export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { admin, payload } = await request.json();
      const updatedMember = await updateMember(id, payload);

      if (!updatedMember) {
        return NextResponse.json({ error: 'Member not found' }, { status: 404 });
      }

      const middleName = updatedMember.middle_name ? ` ${updatedMember.middle_name}` : '';
      const suffix = updatedMember.suffix ? ` ${updatedMember.suffix}` : '';
      const fullName = `${updatedMember.last_name}, ${updatedMember.first_name}${middleName}${suffix}`;

      await createAudit(
        { id: admin.admin_id, name: admin.name },
        `${AUDIT_ACTIONS.MEMBER_PATCH} ${fullName}`,
        getRequestLocation(request),
      );

      return NextResponse.json(updatedMember);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);
