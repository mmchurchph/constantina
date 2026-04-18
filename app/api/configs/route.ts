import { NextResponse } from 'next/server';

import { connectDatabase } from '@/lib/database';
import { withApiAuth } from '@/lib/server';
import { getConfigs } from '@/services/config';

export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const configs = await getConfigs();

    return NextResponse.json(configs);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
});
