import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';
import { createAudit } from '@/services/audit';

/**
 * POST /api/audits
 *
 * Creates an audit log entry.
 *
 * @param request.body.payload - The admin identity `{ id, name }` performing the action.
 * @param request.body.action - A string describing the action (use `AUDIT_ACTIONS` constants).
 * @returns The created `AuditDocument`.
 */
export const POST = withApiAuth(async (request: Request) => {
  try {
    await connectDatabase();

    const { payload, action } = await request.json();

    const location = getRequestLocation(request);

    const audit = await createAudit(payload, action, location);

    return NextResponse.json(audit, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
