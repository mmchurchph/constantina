import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@clerk/nextjs/server';

import { Admin, TargetAudit } from '@mmchurchph/core';

import {
  createAudits,
  getRequestLocation,
  isValidationError,
} from '@mmchurchph/services';

import { getSessionAdmin } from '@/lib/session';

/** The second argument Next.js passes to a dynamic `[id]` route handler. */
export interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * Responds with an expected error (4xx). The message is shown to the user as
 * is, so write it as a full sentence. `details` are added to the body.
 */
export const errorResponse = (
  message: string,
  status: number,
  details?: Record<string, unknown>,
) => NextResponse.json({ ...details, error: message }, { status });

/**
 * Responds to an error thrown in a route handler. A write that fails the
 * schema's validation gets a 400. Anything else is logged and gets a generic
 * 500, so error details never reach the client.
 */
export const handleRouteError = (error: unknown) => {
  // Mongoose's messages name schema paths, so they're replaced, not shown
  if (isValidationError(error)) {
    return errorResponse(
      'Some details are missing or invalid. Check them and try again.',
      400,
    );
  }

  console.error(error);

  return errorResponse('Internal server error', 500);
};

/**
 * Records audits for an admin, in order, from where the request came from. A
 * failed audit is logged rather than thrown, so it never fails the request.
 */
export const logAudit = (
  request: Request,
  admin: Admin,
  ...audits: TargetAudit[]
): Promise<void> =>
  createAudits(
    { id: admin.admin_id, name: admin.name },
    getRequestLocation(request.headers),
    audits,
  );

/**
 * Wraps a route handler so it responds with 401 unless a Clerk user is signed
 * in. Any arguments after the request (e.g. a {@link RouteContext}) are passed
 * through.
 */
export const withApiAuth =
  <A extends unknown[]>(
    handler: (request: NextRequest, ...args: A) => Promise<NextResponse>,
  ) =>
  async (request: NextRequest, ...args: A): Promise<NextResponse> => {
    const { userId } = await auth();

    if (!userId) {
      return errorResponse('You are signed out. Please sign in again.', 401);
    }

    return handler(request, ...args);
  };

/**
 * Wraps a route handler so it responds with 401 unless an admin is signed in,
 * and passes that admin to the handler after the request. The admin always
 * comes from the session, never from the request body.
 */
export const withAdminAuth = <A extends unknown[]>(
  handler: (
    request: NextRequest,
    admin: Admin,
    ...args: A
  ) => Promise<NextResponse>,
) =>
  withApiAuth(async (request: NextRequest, ...args: A) => {
    const admin = await getSessionAdmin();

    if (!admin) {
      return errorResponse(
        'Your session has ended. Please enter your admin code again.',
        401,
      );
    }

    return handler(request, admin, ...args);
  });
