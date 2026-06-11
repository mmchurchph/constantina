import { NextResponse } from 'next/server';

import { auth } from '@clerk/nextjs/server';

export const getRequestLocation = (request: Request): string => {
  const country = request.headers.get('x-vercel-ip-country') || 'Unknown';
  const region = request.headers.get('x-vercel-ip-region') || 'Unknown';
  const city = request.headers.get('x-vercel-ip-city') || 'Unknown';
  return `${city}, ${region}, ${country}`;
};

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
