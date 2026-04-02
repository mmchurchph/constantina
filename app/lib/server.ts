import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

/**
 * Extracts a location string from Vercel geo headers.
 *
 * @param request - The incoming request.
 * @returns A formatted location string (e.g. `Manila, NCR, PH`). Falls back to `Unknown` for any missing header.
 */
export const getRequestLocation = (request: Request): string => {
  const country = request.headers.get('x-vercel-ip-country') || 'Unknown';
  const region = request.headers.get('x-vercel-ip-region') || 'Unknown';
  const city = request.headers.get('x-vercel-ip-city') || 'Unknown';
  return `${city}, ${region}, ${country}`;
};

/**
 * Higher-order function that wraps an API route handler with Clerk authentication.
 *
 * Returns a `401 Unauthorized` response if no valid Clerk session is present.
 *
 * @param handler - The route handler to protect.
 * @returns A wrapped handler that enforces authentication before delegating to the original.
 */
export const withApiAuth = <TParams extends object = object>(
  handler: (
    req: Request,
    context: { params: Promise<TParams> }
  ) => Promise<NextResponse>
) => {
  return async (
    req: Request,
    context: { params: Promise<TParams> }
  ) => {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { data: null, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    return handler(req, context);
  };
};
