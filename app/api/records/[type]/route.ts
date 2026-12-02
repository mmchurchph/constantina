import { NextRequest, NextResponse } from 'next/server';

import {
  AuditAction,
  AuditTargetType,
  MemberRecord,
  parseMemberRecordType,
} from '@mmchurchph/core';

import { createRecord } from '@mmchurchph/services';

import { ERROR_MESSAGES } from '@/constants/messages';
import { connectDatabase } from '@/lib/database';
import { pickRecordFields } from '@/lib/payload';

import {
  errorResponse,
  handleRouteError,
  logAudit,
  withAdminAuth,
} from '@/lib/server';

interface RecordTypeContext {
  params: Promise<{ type: string }>;
}

/**
 * Creates a record of the type in the URL (e.g. `/api/records/baptism`) for an
 * active member. A member can have one active record of each type.
 */
export const POST = withAdminAuth(
  async (request: NextRequest, admin, context: RecordTypeContext) => {
    const type = parseMemberRecordType((await context.params).type);

    if (!type) return errorResponse(ERROR_MESSAGES.RECORD_TYPE_NOT_FOUND, 404);

    try {
      await connectDatabase();

      const { payload } = await request.json();
      const result = await createRecord(type, {
        ...pickRecordFields(payload),
        member_id: payload?.member_id,
      } as Partial<MemberRecord>);

      if (result.status === 'member_not_found') {
        return errorResponse(ERROR_MESSAGES.MEMBER_NOT_FOUND, 404);
      }

      if (result.status === 'member_deleted') {
        return errorResponse(ERROR_MESSAGES.MEMBER_DELETED, 409);
      }

      if (result.status === 'exists') {
        return errorResponse(
          `This member already has a ${type.toLowerCase()} record.`,
          409,
        );
      }

      const { record } = result;

      await logAudit(request, admin, {
        action: AuditAction.RecordCreated,
        target_type: AuditTargetType.Record,
        target_id: record.record_id,
        details: { member_id: record.member_id, record_type: type },
      });

      return NextResponse.json(record, { status: 201 });
    } catch (error) {
      return handleRouteError(error);
    }
  },
);
