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
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}

/**
 * POST /api/audits
 * @param request The payload for the new Audit
 */
export async function POST(request: Request) {
  try {
    await connectDatabase();

    const { payload, action } = await request.json();

    const country = request.headers.get('x-vercel-ip-country') || 'Unknown';
    const region = request.headers.get('x-vercel-ip-region') || 'Unknown';
    const city = request.headers.get('x-vercel-ip-city') || 'Unknown';
    const location = `${city}, ${region}, ${country}`;

    const audit = await createAudit(payload, action, location);

    return NextResponse.json(audit, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
