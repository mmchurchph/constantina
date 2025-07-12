import { NextResponse } from 'next/server';
import { connectDatabase } from '@/lib/database';
import { createAudit, getAudits } from '@/services/audit';

/**
 * GET /api/audits
 */
export async function GET() {
  try {
    await connectDatabase();
    const audits = await getAudits();

    return NextResponse.json(audits);
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch audit logs' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/audits
 * @param request The payload for the new Audit
 */
export async function POST(request: Request) {
  try {
    await connectDatabase();

    const { admin, action } = await request.json();
    const audit = await createAudit(admin, action);

    return NextResponse.json(audit, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to log audit' }, { status: 500 });
  }
}
