import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';

import {
  getMember,
  getMemberByRegistryNumber,
  updateMember,
} from '@/services/member';

/**
 * GET /api/members/:id
 *
 * Fetches a member by UUID or registry number.
 *
 * @param id - The member's UUID (default) or registry number.
 * @param request.query.by - Pass `registry` to look up by registry number instead of UUID.
 * @returns The matching `MemberDocument`, or `null` if not found.
 */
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

/**
 * PATCH /api/members/:id
 *
 * Applies a partial update to a member document.
 *
 * @param id - The member's UUID.
 * @param request.body - The fields to update.
 * @returns The updated `MemberDocument`, or a 404 if not found.
 */
export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const payload = await request.json();
      const updatedMember = await updateMember(id, payload);

      if (updatedMember) {
        return NextResponse.json(updatedMember);
      }

      return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);
