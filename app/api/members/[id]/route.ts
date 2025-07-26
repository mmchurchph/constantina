import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { getBaptism } from '@/services/baptism';
import { getConfirmation } from '@/services/confirmation';
import { getMember, getMemberByRegistryNumber } from '@/services/member';

type RequestParams = {
  params: {
    id: string;
  };
};

/**
 * GET /api/members/:id
 */
export async function GET(request: Request, { params }: RequestParams) {
  const { id } = await params;

  try {
    await connectDatabase();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    if (type === 'registry') {
      const member = await getMemberByRegistryNumber(id);
      const baptism = member && (await getBaptism(member.memberId));
      const confirmation = member && (await getConfirmation(member.memberId));

      return NextResponse.json({ member, baptism, confirmation });
    }

    const member = await getMember(id);

    return NextResponse.json(member);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
