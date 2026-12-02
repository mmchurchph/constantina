import { NextRequest, NextResponse } from 'next/server';

import {
  AuditAction,
  AuditTargetType,
  parseMemberRecordType,
} from '@mmchurchph/core';

import {
  getRecordById,
  getRecordByMemberId,
  updateRecord,
} from '@mmchurchph/services';

import { ERROR_MESSAGES } from '@/constants/messages';
import { connectDatabase } from '@/lib/database';
import { pickRecordFields } from '@/lib/payload';

import {
  errorResponse,
  handleRouteError,
  logAudit,
  withAdminAuth,
} from '@/lib/server';

interface RecordContext {
  params: Promise<{ type: string; id: string }>;
}

/**
 * Finds an active record of the type in the URL by its id, or a member's
 * record with `?by=member_id`. A member without one gives null, since most
 * members don't have every record; an unknown record id is a 404.
 */
export const GET = withAdminAuth(
  async (request: NextRequest, _admin, context: RecordContext) => {
    const { type: segment, id } = await context.params;
    const type = parseMemberRecordType(segment);

    if (!type) return errorResponse(ERROR_MESSAGES.RECORD_TYPE_NOT_FOUND, 404);

    try {
      await connectDatabase();

      const { searchParams } = new URL(request.url);

      if (searchParams.get('by') === 'member_id') {
        return NextResponse.json(await getRecordByMemberId(id, type));
      }

      const record = await getRecordById(id, type);

      if (!record) return errorResponse(ERROR_MESSAGES.RECORD_NOT_FOUND, 404);

      return NextResponse.json(record);
    } catch (error) {
      return handleRouteError(error);
    }
  },
);

/**
 * Updates an active record. Fields sent as null or '' are cleared. Records of
 * a deleted member can't be changed.
 */
export const PATCH = withAdminAuth(
  async (request: NextRequest, admin, context: RecordContext) => {
    const { type: segment, id } = await context.params;
    const type = parseMemberRecordType(segment);

    if (!type) return errorResponse(ERROR_MESSAGES.RECORD_TYPE_NOT_FOUND, 404);

    try {
      await connectDatabase();

      const { payload } = await request.json();
      const result = await updateRecord(id, pickRecordFields(payload), type);

      if (result.status === 'not_found') {
        return errorResponse(ERROR_MESSAGES.RECORD_NOT_FOUND, 404);
      }

      if (result.status === 'member_deleted') {
        return errorResponse(ERROR_MESSAGES.MEMBER_DELETED, 409);
      }

      const { record } = result;

      await logAudit(request, admin, {
        action: AuditAction.RecordUpdated,
        target_type: AuditTargetType.Record,
        target_id: record.record_id,
        details: { member_id: record.member_id, record_type: type },
      });

      return NextResponse.json(record);
    } catch (error) {
      return handleRouteError(error);
    }
  },
);
