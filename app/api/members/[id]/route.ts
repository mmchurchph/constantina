import { NextRequest, NextResponse } from 'next/server';

import {
  AuditAction,
  AuditTargetType,
  formatPersonName,
} from '@mmchurchph/core';

import {
  getMember,
  getMemberByRegistryNumber,
  isDuplicateKeyError,
  updateMember,
} from '@mmchurchph/services';

import { ERROR_MESSAGES } from '@/constants/messages';
import { connectDatabase } from '@/lib/database';
import { pickMemberFields } from '@/lib/payload';

import {
  errorResponse,
  handleRouteError,
  logAudit,
  RouteContext,
  withAdminAuth,
} from '@/lib/server';

/**
 * Finds a member by id, or by registry number with `?by=registry`. Deleted
 * members are included. A registry number with no member gives null, since
 * that's how a free number is found; an unknown id is a 404.
 */
export const GET = withAdminAuth(
  async (request: NextRequest, _admin, context: RouteContext) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { searchParams } = new URL(request.url);

      if (searchParams.get('by') === 'registry') {
        return NextResponse.json(await getMemberByRegistryNumber(id));
      }

      const member = await getMember(id);

      if (!member) return errorResponse(ERROR_MESSAGES.MEMBER_NOT_FOUND, 404);

      return NextResponse.json(member);
    } catch (error) {
      return handleRouteError(error);
    }
  },
);

/**
 * Updates a member. Fields sent as null or '' are cleared. Deleted members
 * can't be changed.
 */
export const PATCH = withAdminAuth(
  async (request: NextRequest, admin, context: RouteContext) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { payload } = await request.json();
      const member = await updateMember(id, pickMemberFields(payload));

      if (!member) {
        const existing = await getMember(id);

        return existing
          ? errorResponse(ERROR_MESSAGES.MEMBER_DELETED, 409)
          : errorResponse(ERROR_MESSAGES.MEMBER_NOT_FOUND, 404);
      }

      await logAudit(request, admin, {
        action: AuditAction.MemberUpdated,
        target_type: AuditTargetType.Member,
        target_id: member.member_id,
        details: { name: formatPersonName(member) },
      });

      return NextResponse.json(member);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        return errorResponse(ERROR_MESSAGES.REGISTRY_NUMBER_TAKEN, 409);
      }

      return handleRouteError(error);
    }
  },
);
