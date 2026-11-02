import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';
import { createAudit } from '@/services/audit';

import { deletePendingApprovalRequest } from '@/services/approvalRequest';

export const DELETE = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { admin } = await request.json();
      const deletedRequest = await deletePendingApprovalRequest(id);

      if (!deletedRequest) {
        return NextResponse.json(
          { error: 'Pending request not found' },
          { status: 404 },
        );
      }

      await createAudit(
        { id: admin.admin_id, name: admin.name },
        'Request Deleted',
        getRequestLocation(request),
        {
          target_type: 'Request',
          target_id: deletedRequest.request_id,
          details: {
            action: deletedRequest.action,
            target_type: deletedRequest.target_type,
            target_id: deletedRequest.target_id,
          },
        },
      );

      return NextResponse.json(deletedRequest);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);
