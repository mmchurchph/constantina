import { NextRequest, NextResponse } from 'next/server';

import {
  ApprovalRequestAction,
  AuditAction,
  AuditTargetType,
} from '@mmchurchph/core';

import {
  createApprovalRequest,
  CreateApprovalRequestResult,
  getPendingApprovalRequest,
} from '@mmchurchph/services';

import { ERROR_MESSAGES } from '@/constants/messages';
import { connectDatabase } from '@/lib/database';

import {
  errorResponse,
  handleRouteError,
  logAudit,
  withAdminAuth,
} from '@/lib/server';

// The response for each way a request can't be created
const REJECTIONS: Record<
  Exclude<CreateApprovalRequestResult['status'], 'created'>,
  { message: string; status: number }
> = {
  unsupported: { message: 'This request is not supported.', status: 400 },
  reason_required: { message: 'A reason is required.', status: 400 },
  not_found: {
    message: 'What this request is for no longer exists.',
    status: 404,
  },
  member_deleted: { message: ERROR_MESSAGES.MEMBER_DELETED, status: 409 },
  member_not_deleted: { message: 'This member is not deleted.', status: 409 },
  pending_exists: {
    message: 'A request for this is already pending.',
    status: 409,
  },
};

/**
 * Finds the pending request for `?target_id=&action=`, or null if there is
 * none.
 */
export const GET = withAdminAuth(async (request: NextRequest) => {
  try {
    await connectDatabase();

    const { searchParams } = new URL(request.url);
    const targetId = searchParams.get('target_id');
    const action = searchParams.get('action') as ApprovalRequestAction | null;

    if (!targetId || !action) {
      return errorResponse('A target and an action are required.', 400);
    }

    const approvalRequest = await getPendingApprovalRequest(targetId, action);

    return NextResponse.json(approvalRequest);
  } catch (error) {
    return handleRouteError(error);
  }
});

/**
 * Asks tancing's main admin to delete a member or record, or restore a
 * member. A target can have one pending request per action.
 */
export const POST = withAdminAuth(async (request: NextRequest, admin) => {
  try {
    await connectDatabase();

    const { payload } = await request.json();
    const result = await createApprovalRequest({
      action: payload?.action,
      target_id: payload?.target_id,
      admin_id: admin.admin_id,
      admin_name: admin.name,
      reason: payload?.reason,
    });

    if (result.status !== 'created') {
      const { message, status } = REJECTIONS[result.status];

      return errorResponse(message, status);
    }

    const { approvalRequest } = result;

    await logAudit(request, admin, {
      action: AuditAction.RequestCreated,
      target_type: AuditTargetType.Request,
      target_id: approvalRequest.request_id,
      details: {
        action: approvalRequest.action,
        target_type: approvalRequest.target_type,
        target_id: approvalRequest.target_id,
      },
    });

    return NextResponse.json(approvalRequest, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
});
