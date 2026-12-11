import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@clerk/nextjs/server';

import { adminAudit, AuditAction } from '@mmchurchph/core';
import { endAdminSession, startAdminSession } from '@mmchurchph/services';

import { connectDatabase } from '@/lib/database';

import {
  errorResponse,
  handleRouteError,
  logAudit,
  withApiAuth,
} from '@/lib/server';

import {
  clearSessionCookie,
  getSessionAdmin,
  getSessionToken,
  setSessionCookie,
} from '@/lib/session';

/**
 * Returns the signed-in admin, or null if there's no valid session. A missing
 * session is not an error: the home page asks for a code instead.
 */
export const GET = withApiAuth(async () => {
  try {
    await connectDatabase();
    const admin = await getSessionAdmin();

    return NextResponse.json(admin);
  } catch (error) {
    return handleRouteError(error);
  }
});

/** Signs an admin in with their code and starts a session. */
export const POST = withApiAuth(async (request: NextRequest) => {
  try {
    await connectDatabase();

    const { userId } = await auth();
    const { payload } = await request.json();
    const code = typeof payload?.code === 'string' ? payload.code.trim() : '';

    if (!userId) {
      return errorResponse('You are signed out. Please sign in again.', 401);
    }

    if (!code) return errorResponse('Enter your admin code.', 400);

    const result = await startAdminSession(code, userId);

    if (result.status === 'locked') {
      return errorResponse('Too many incorrect codes.', 429, {
        lockedUntil: result.lockedUntil,
      });
    }

    if (result.status === 'invalid') {
      const { attemptsLeft } = result;
      const attempts = attemptsLeft === 1 ? 'attempt' : 'attempts';

      return errorResponse(
        `Invalid code. ${attemptsLeft} ${attempts} left.`,
        401,
      );
    }

    await setSessionCookie(result.token);
    await logAudit(
      request,
      result.admin,
      adminAudit(AuditAction.AdminLogin, result.admin),
    );

    return NextResponse.json(result.admin);
  } catch (error) {
    return handleRouteError(error);
  }
});

/** Signs the admin out, ending their session. */
export const DELETE = withApiAuth(async (request: NextRequest) => {
  try {
    await connectDatabase();

    const token = await getSessionToken();
    const admin = token && (await endAdminSession(token));

    await clearSessionCookie();

    if (admin) {
      await logAudit(
        request,
        admin,
        adminAudit(AuditAction.AdminLogout, admin),
      );
    }

    return NextResponse.json(null);
  } catch (error) {
    return handleRouteError(error);
  }
});
