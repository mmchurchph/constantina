import { NextResponse } from 'next/server';

import { getOfficiants } from '@mmchurchph/services';

import { connectDatabase } from '@/lib/database';
import { handleRouteError, withAdminAuth } from '@/lib/server';

/** Lists all officiants, active or not. */
export const GET = withAdminAuth(async () => {
  try {
    await connectDatabase();
    const officiants = await getOfficiants();

    return NextResponse.json(officiants);
  } catch (error) {
    return handleRouteError(error);
  }
});
