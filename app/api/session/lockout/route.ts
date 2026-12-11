import { NextResponse } from 'next/server';

import { auth } from '@clerk/nextjs/server';

import { getAdminLockout } from '@mmchurchph/services';

import { connectDatabase } from '@/lib/database';

import { errorResponse, handleRouteError, withApiAuth } from '@/lib/server';

/** Returns when code entry unlocks, or null if it isn't locked. */
export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();

    const { userId } = await auth();

    if (!userId) {
      return errorResponse('You are signed out. Please sign in again.', 401);
    }

    return NextResponse.json(await getAdminLockout(userId));
  } catch (error) {
    return handleRouteError(error);
  }
});
