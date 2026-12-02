import { NextRequest, NextResponse } from 'next/server';

import { AuditAction, AuditTargetType } from '@mmchurchph/core';
import { deletePendingApprovalRequest } from '@mmchurchph/services';

import { connectDatabase } from '@/lib/database';

import {
  errorResponse,
  handleRouteError,
  logAudit,
  RouteContext,
  withAdminAuth,
} from '@/lib/server';

/** Cancels a pending request. Any admin can cancel any pending request. */
export const DELETE = withAdminAuth(
  async (request: NextRequest, admin, context: RouteContext) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const approvalRequest = await deletePendingApprovalRequest(id);

      if (!approvalRequest) {
        return errorResponse(
          'This request has already been reviewed or cancelled.',
          404,
        );
      }

      await logAudit(request, admin, {
        action: AuditAction.RequestDeleted,
        target_type: AuditTargetType.Request,
        target_id: approvalRequest.request_id,
        details: {
          action: approvalRequest.action,
          target_type: approvalRequest.target_type,
          target_id: approvalRequest.target_id,
        },
      });

      return NextResponse.json(approvalRequest);
    } catch (error) {
      return handleRouteError(error);
    }
  },
);
