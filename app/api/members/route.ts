import { NextRequest, NextResponse } from 'next/server';

import {
  AuditAction,
  AuditTargetType,
  formatPersonName,
  Member,
  parsePageParams,
} from '@mmchurchph/core';

import {
  createMember,
  isDuplicateKeyError,
  MEMBER_SEARCH_LIMIT,
  searchMembers,
} from '@mmchurchph/services';

import { ERROR_MESSAGES } from '@/constants/messages';
import { connectDatabase } from '@/lib/database';
import { pickMemberFields } from '@/lib/payload';

import {
  errorResponse,
  handleRouteError,
  logAudit,
  withAdminAuth,
} from '@/lib/server';

/**
 * Searches members by name, birth date or registry number. Returns one page
 * of results, at most {@link MEMBER_SEARCH_LIMIT} at a time.
 */
export const GET = withAdminAuth(async (request: NextRequest) => {
  try {
    await connectDatabase();

    const { searchParams } = new URL(request.url);

    const result = await searchMembers({
      firstName: searchParams.get('firstName') ?? undefined,
      lastName: searchParams.get('lastName') ?? undefined,
      birthDate: searchParams.get('birthDate') ?? undefined,
      registryNumber: searchParams.get('registryNumber') ?? undefined,
      ...parsePageParams(searchParams, MEMBER_SEARCH_LIMIT),
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleRouteError(error);
  }
});

/** Creates an active member. */
export const POST = withAdminAuth(async (request: NextRequest, admin) => {
  try {
    await connectDatabase();

    const { payload } = await request.json();
    const member = await createMember(
      pickMemberFields(payload) as Partial<Member>,
    );

    await logAudit(request, admin, {
      action: AuditAction.MemberCreated,
      target_type: AuditTargetType.Member,
      target_id: member.member_id,
      details: { name: formatPersonName(member) },
    });

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return errorResponse(ERROR_MESSAGES.REGISTRY_NUMBER_TAKEN, 409);
    }

    return handleRouteError(error);
  }
});
