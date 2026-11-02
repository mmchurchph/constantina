import { NextResponse } from 'next/server';

import {
  ApprovalRequestAction,
  ApprovalRequestTargetType,
} from '@mmchurchph/types';

import { RecordType } from '@/constants/records';
import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';
import { createAudit } from '@/services/audit';

import {
  createApprovalRequest,
  getPendingApprovalRequest,
} from '@/services/approvalRequest';

import { getBaptismByRecordId } from '@/services/baptism';
import { getConfirmationByRecordId } from '@/services/confirmation';
import { getMember } from '@/services/member';

// Actions Constantina can request, and the target type each applies to
const ACTION_TARGET_TYPES: Record<string, ApprovalRequestTargetType> = {
  [ApprovalRequestAction.MemberDelete]: ApprovalRequestTargetType.Member,
  [ApprovalRequestAction.MemberRestore]: ApprovalRequestTargetType.Member,
  [ApprovalRequestAction.RecordDelete]: ApprovalRequestTargetType.Record,
};

export const GET = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { searchParams } = new URL(request.url);
    const targetId = searchParams.get('target_id');
    const action = searchParams.get('action') as ApprovalRequestAction | null;

    if (!targetId || !action) {
      return NextResponse.json(
        { error: 'target_id and action are required' },
        { status: 400 },
      );
    }

    const approvalRequest = await getPendingApprovalRequest(targetId, action);
    return NextResponse.json(approvalRequest);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});

export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { admin, payload } = await request.json();
    const reason = typeof payload.reason === 'string' ? payload.reason.trim() : '';

    if (!reason) {
      return NextResponse.json({ error: 'Reason is required' }, { status: 400 });
    }

    if (ACTION_TARGET_TYPES[payload.action as string] !== payload.target_type) {
      return NextResponse.json(
        { error: 'Invalid action for target type' },
        { status: 400 },
      );
    }

    // e.g. "Member Delete Reason", or "Baptism Record Delete Reason" for records
    let reasonLabel = `${payload.action} Reason`;

    if (payload.target_type === ApprovalRequestTargetType.Member) {
      const member = await getMember(payload.target_id);

      if (!member) {
        return NextResponse.json({ error: 'Member not found' }, { status: 404 });
      }

      const isRestore = payload.action === ApprovalRequestAction.MemberRestore;

      if (isRestore && !member.deleted_at) {
        return NextResponse.json(
          { error: 'Member is not deleted' },
          { status: 409 },
        );
      }

      if (!isRestore && member.deleted_at) {
        return NextResponse.json({ error: 'Member is deleted' }, { status: 409 });
      }
    }

    if (payload.target_type === ApprovalRequestTargetType.Record) {
      const baptism = await getBaptismByRecordId(payload.target_id);
      const record =
        baptism ?? (await getConfirmationByRecordId(payload.target_id));

      if (!record) {
        return NextResponse.json({ error: 'Record not found' }, { status: 404 });
      }

      const member = await getMember(record.member_id);

      if (member?.deleted_at) {
        return NextResponse.json({ error: 'Member is deleted' }, { status: 409 });
      }

      const recordType = baptism ? RecordType.Baptism : RecordType.Confirmation;
      reasonLabel = `${recordType} ${reasonLabel}`;
    }

    const pendingRequest = await getPendingApprovalRequest(
      payload.target_id,
      payload.action,
    );

    if (pendingRequest) {
      return NextResponse.json(
        { error: 'A pending request already exists' },
        { status: 409 },
      );
    }

    const approvalRequest = await createApprovalRequest({
      action: payload.action,
      target_type: payload.target_type,
      target_id: payload.target_id,
      admin_id: admin.admin_id,
      admin_name: admin.name,
      reason: `${reasonLabel}: ${reason}`,
    });

    await createAudit(
      { id: admin.admin_id, name: admin.name },
      'Request Created',
      getRequestLocation(request),
      {
        target_type: 'Request',
        target_id: approvalRequest.request_id,
        details: {
          action: approvalRequest.action,
          target_type: approvalRequest.target_type,
          target_id: approvalRequest.target_id,
        },
      },
    );

    return NextResponse.json(approvalRequest, { status: 201 });
  } catch (error) {
    // Partial unique index on pending { target_id, action } caught a race
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json(
        { error: 'A pending request already exists' },
        { status: 409 },
      );
    }

    return NextResponse.json({ error }, { status: 500 });
  }
});
