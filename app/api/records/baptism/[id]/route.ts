import { NextResponse } from 'next/server';

import { AUDIT_ACTIONS } from '@/constants/audit';

import { connectDatabase } from '@/lib/database';
import { getRequestLocation, withApiAuth } from '@/lib/server';

import { createAudit } from '@/services/audit';
import {
  getBaptism,
  getBaptismByRecordId,
  updateBaptismByRecordId,
} from '@/services/baptism';

export const GET = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { searchParams } = new URL(request.url);
      const by = searchParams.get('by');

      if (by === 'member_id') {
        const baptism = await getBaptism(id);
        return NextResponse.json(baptism);
      }

      const baptism = await getBaptismByRecordId(id);
      if (!baptism) return NextResponse.json({ error: 'Baptism not found' }, { status: 404 });
      return NextResponse.json(baptism);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);

export const PATCH = withApiAuth(
  async (request: Request, context: { params: Promise<{ id: string }> }) => {
    const { id } = await context.params;

    try {
      await connectDatabase();

      const { admin, payload } = await request.json();
      const updated = await updateBaptismByRecordId(id, payload);

      if (!updated) {
        return NextResponse.json({ error: 'Baptism not found' }, { status: 404 });
      }

      await createAudit(
        { id: admin.admin_id, name: admin.name },
        `${AUDIT_ACTIONS.RECORD_BAPTISM_PATCH} ${updated.record_id}`,
        getRequestLocation(request),
      );

      return NextResponse.json(updated);
    } catch (error) {
      return NextResponse.json({ error }, { status: 500 });
    }
  },
);
